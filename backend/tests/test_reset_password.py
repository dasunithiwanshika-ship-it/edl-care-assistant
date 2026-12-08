"""
Unit tests for the Forgot / Reset Password endpoint (POST /api/auth/reset-password).
Uses an in-memory mock MongoDB database override so tests are fast, isolated, and deterministic.
"""

import re
from fastapi import FastAPI
from fastapi.testclient import TestClient

from backend.app.routers.auth import router as auth_router
from backend.app.mongo_db import get_db
from backend.app.auth import hash_password, verify_password

app = FastAPI()
app.include_router(auth_router)


class _FakeUpdateResult:
    def __init__(self, modified_count: int):
        self.modified_count = modified_count


class _FakeCollection:
    def __init__(self, docs=None):
        self.docs = list(docs or [])

    def _matches(self, doc, query):
        for key, cond in query.items():
            if key == "$or":
                if not any(self._matches(doc, sub) for sub in cond):
                    return False
            elif isinstance(cond, dict):
                val = doc.get(key)
                if "$regex" in cond:
                    flags = re.IGNORECASE if "i" in cond.get("$options", "") else 0
                    if val is None or not re.search(cond["$regex"], str(val), flags):
                        return False
                else:
                    return False
            else:
                if doc.get(key) != cond:
                    return False
        return True

    def find_one(self, query=None, sort=None):
        query = query or {}
        for doc in self.docs:
            if self._matches(doc, query):
                return doc
        return None

    def insert_one(self, doc):
        self.docs.append(dict(doc))

    def update_one(self, query, update):
        for doc in self.docs:
            if self._matches(doc, query):
                if "$set" in update:
                    doc.update(update["$set"])
                return _FakeUpdateResult(1)
        return _FakeUpdateResult(0)

    def update_many(self, query, update):
        count = 0
        for doc in self.docs:
            if self._matches(doc, query):
                if "$set" in update:
                    doc.update(update["$set"])
                count += 1
        return _FakeUpdateResult(count)


class _FakeDB:
    def __init__(self):
        self.customers = _FakeCollection([
            {
                "id": 1,
                "username": "customer_low",
                "email": "dasuni.demo@edl.lk",
                "phone": "0771234567",
                "full_name": "Dasuni Demo",
                "hashed_password": hash_password("oldpass123"),
            }
        ])
        self.accounts = _FakeCollection([
            {
                "id": 1,
                "account_number": "0412345678",
                "customer_id": 1,
            }
        ])
        self.session_tokens = _FakeCollection([
            {
                "token_hash": "abc123",
                "jti": "jti-1",
                "account_number": "0412345678",
                "customer_id": 1,
                "revoked": False,
                "revoked_at": None,
            }
        ])


def _with_fake_db():
    fake_db = _FakeDB()

    def override_get_db():
        yield fake_db

    app.dependency_overrides[get_db] = override_get_db
    return fake_db, TestClient(app)


def test_reset_password_by_email_and_login_with_new_password():
    fake_db, client = _with_fake_db()
    try:
        res = client.post(
            "/api/auth/reset-password",
            json={
                "identifier": "DASUNI.DEMO@EDL.LK",
                "new_password": "newSecret99",
                "confirm_password": "newSecret99",
            },
        )
        assert res.status_code == 200
        body = res.json()
        assert body["status"] == "SUCCESS"
        assert body["username"] == "customer_low"
        assert body["account_number"] == "0412345678"

        # Stored password must be Bcrypt-hashed and match the new password only
        updated = fake_db.customers.docs[0]
        assert updated["hashed_password"].startswith("$2b$")
        assert verify_password(updated["hashed_password"], "newSecret99") is True
        assert verify_password(updated["hashed_password"], "oldpass123") is False

        # Existing active sessions must be revoked
        assert fake_db.session_tokens.docs[0]["revoked"] is True

        # Old password must fail login; new password must succeed
        old_login = client.post(
            "/api/auth/login",
            json={"username": "0412345678", "password": "oldpass123"},
        )
        assert old_login.status_code == 401

        new_login = client.post(
            "/api/auth/login",
            json={"username": "0412345678", "password": "newSecret99"},
        )
        assert new_login.status_code == 200
        assert new_login.json()["account_number"] == "0412345678"
    finally:
        app.dependency_overrides.clear()


def test_reset_password_by_account_number_and_phone():
    fake_db, client = _with_fake_db()
    try:
        res_acc = client.post(
            "/api/auth/reset-password",
            json={"identifier": "0412345678", "new_password": "accPassword1"},
        )
        assert res_acc.status_code == 200
        assert verify_password(fake_db.customers.docs[0]["hashed_password"], "accPassword1") is True

        res_phone = client.post(
            "/api/auth/reset-password",
            json={"identifier": "0771234567", "new_password": "phonePassword2"},
        )
        assert res_phone.status_code == 200
        assert verify_password(fake_db.customers.docs[0]["hashed_password"], "phonePassword2") is True
    finally:
        app.dependency_overrides.clear()


def test_reset_password_not_found():
    _, client = _with_fake_db()
    try:
        res = client.post(
            "/api/auth/reset-password",
            json={
                "identifier": "nonexistent@example.com",
                "new_password": "newSecret99",
                "confirm_password": "newSecret99",
            },
        )
        assert res.status_code == 404
        assert "no account found" in res.json()["detail"].lower()
    finally:
        app.dependency_overrides.clear()


def test_reset_password_validation_errors():
    _, client = _with_fake_db()
    try:
        # Mismatched confirmation password
        res_mismatch = client.post(
            "/api/auth/reset-password",
            json={
                "identifier": "0412345678",
                "new_password": "newSecret99",
                "confirm_password": "differentPassword",
            },
        )
        assert res_mismatch.status_code == 400
        assert "match" in res_mismatch.json()["detail"].lower()

        # Too short password (< 6 chars)
        res_short = client.post(
            "/api/auth/reset-password",
            json={
                "identifier": "0412345678",
                "new_password": "123",
                "confirm_password": "123",
            },
        )
        assert res_short.status_code == 422
    finally:
        app.dependency_overrides.clear()
