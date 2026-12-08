"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Globe,
  Mail,
} from "lucide-react";
import { EDLCareLogo } from "@/components/EDLCareLogo";
import { api } from "@/services/api";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!identifier.trim()) {
      errors.identifier = "Please enter your account number, username, email, or phone number.";
    }

    if (!newPassword) {
      errors.newPassword = "New password is required.";
    } else if (newPassword.length < 6) {
      errors.newPassword = "New password must be at least 6 characters long.";
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your new password.";
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const res = await api.resetPassword(identifier.trim(), newPassword, confirmPassword);
      setSuccessMessage(
        res.message || "Your password has been updated successfully. You can now sign in."
      );
      setNewPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err: any) {
      setErrorMessage(
        err.message || "Could not update password. Please check your account details."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const hasMinLength = newPassword.length >= 6;
  const hasLetter = /[a-zA-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const passwordsMatch = confirmPassword.length > 0 && newPassword === confirmPassword;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white dark:bg-[#0c0f14] text-slate-900 dark:text-white select-none">
      {/* LEFT PANEL: Corporate Hero matching EDLCare Login */}
      <div
        className="lg:w-[55%] min-h-[380px] lg:min-h-screen relative p-8 sm:p-14 lg:p-16 flex flex-col justify-between overflow-hidden text-white"
        style={{
          background: "linear-gradient(135deg, #13171e 0%, #1e2430 50%, #0d1117 100%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "radial-gradient(#F8BB15 1px, transparent 1px), radial-gradient(#6c002c 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            backgroundPosition: "0 0, 14px 14px",
          }}
        />

        <div className="relative z-10 space-y-6 max-w-xl">
          <p className="text-[11px] sm:text-xs font-mono font-bold tracking-[0.25em] text-[#d4af37] uppercase">
            Electricity Distribution Lanka (Private) Limited
          </p>

          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#d4af37]/60 bg-[#d4af37]/10 text-[#d4af37] text-[11px] font-bold tracking-wider uppercase">
            <ShieldCheck className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>Account Recovery &amp; Password Update</span>
          </div>

          <h1
            className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-tight leading-[1.15]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Update Your Password<br />Quickly &amp; Securely
          </h1>

          <div>
            <p className="text-xs sm:text-sm font-bold tracking-widest text-slate-200 uppercase">
              Instant Access Restoration for EDLCare Accounts
            </p>
            <div className="w-12 h-1 bg-[#d4af37] mt-2 rounded-full" />
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pt-1">
            Forgot your password? Enter your registered Account Number, Username, Email Address, or
            Mobile Number along with your new password. Your password is encrypted with Bcrypt and
            takes effect immediately across web and mobile.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-4 pt-8 text-xs text-slate-400">
          <span className="font-bold tracking-wider uppercase text-[10px]">EDL Care Hotline</span>
          <span className="font-mono font-bold text-[#d4af37]">1987</span>
          <span className="text-slate-600">•</span>
          <span>info@edl.lk</span>
        </div>
      </div>

      {/* RIGHT PANEL: Reset Password Form */}
      <div className="lg:w-[45%] min-h-screen bg-slate-50 dark:bg-[#13171d] p-6 sm:p-12 lg:p-14 flex flex-col justify-between items-center">
        <div className="w-full max-w-sm my-auto space-y-6">
          <div className="text-center space-y-2">
            <EDLCareLogo size="md" showSubtitle={true} />
            <h2 className="text-base sm:text-lg font-bold text-[#6c002c] dark:text-[#f87171] pt-1">
              Reset Your Password
            </h2>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#1a212b] border border-slate-200/90 dark:border-slate-800 p-6 sm:p-7 shadow-card space-y-5">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Set a New Password
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Enter your account details and choose a new password to regain access.
              </p>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <p>{successMessage}</p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-normal mt-1">
                    Redirecting to Sign In...
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Identifier */}
              <div>
                <label className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  <span>Account Number / Username / Email / Mobile</span>
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (fieldErrors.identifier) {
                      setFieldErrors((prev) => ({ ...prev, identifier: "" }));
                    }
                  }}
                  placeholder="e.g. 0412345678 or name@example.com"
                  required
                  className={`w-full px-3.5 py-2.5 rounded-xl border ${
                    fieldErrors.identifier
                      ? "border-red-400 dark:border-red-500 bg-red-50/30"
                      : "border-blue-200 dark:border-slate-700 bg-[#f0f5ff] dark:bg-slate-900"
                  } text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-[#6c002c]`}
                />
                {fieldErrors.identifier && (
                  <p className="text-[11px] text-red-500 font-medium mt-1">
                    {fieldErrors.identifier}
                  </p>
                )}
              </div>

              {/* New Password */}
              <div>
                <label className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                  <span>New Password</span>
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (fieldErrors.newPassword) {
                        setFieldErrors((prev) => ({ ...prev, newPassword: "" }));
                      }
                    }}
                    placeholder="At least 6 characters"
                    required
                    className={`w-full px-3.5 py-2.5 rounded-xl border ${
                      fieldErrors.newPassword
                        ? "border-red-400 dark:border-red-500 bg-red-50/30"
                        : "border-blue-200 dark:border-slate-700 bg-[#f0f5ff] dark:bg-slate-900"
                    } text-slate-900 dark:text-white font-medium pr-10 focus:outline-none focus:ring-2 focus:ring-[#6c002c]`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.newPassword && (
                  <p className="text-[11px] text-red-500 font-medium mt-1">
                    {fieldErrors.newPassword}
                  </p>
                )}

                <div className="flex items-center gap-3 pt-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                  <span
                    className={`flex items-center gap-1 ${
                      hasMinLength ? "text-emerald-600 dark:text-emerald-400 font-semibold" : ""
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        hasMinLength ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"
                      }`}
                    />
                    6+ chars
                  </span>
                  <span
                    className={`flex items-center gap-1 ${
                      hasLetter ? "text-emerald-600 dark:text-emerald-400 font-semibold" : ""
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        hasLetter ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"
                      }`}
                    />
                    Letters
                  </span>
                  <span
                    className={`flex items-center gap-1 ${
                      hasNumber ? "text-emerald-600 dark:text-emerald-400 font-semibold" : ""
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        hasNumber ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"
                      }`}
                    />
                    Numbers
                  </span>
                </div>
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Confirm New Password</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (fieldErrors.confirmPassword) {
                        setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }));
                      }
                    }}
                    placeholder="Re-enter your new password"
                    required
                    className={`w-full px-3.5 py-2.5 rounded-xl border ${
                      fieldErrors.confirmPassword
                        ? "border-red-400 dark:border-red-500 bg-red-50/30"
                        : "border-blue-200 dark:border-slate-700 bg-[#f0f5ff] dark:bg-slate-900"
                    } text-slate-900 dark:text-white font-medium pr-10 focus:outline-none focus:ring-2 focus:ring-[#6c002c]`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="text-[11px] text-red-500 font-medium mt-1">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
                {passwordsMatch && (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Passwords match</span>
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#6c002c] hover:bg-[#550022] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{isLoading ? "Updating Password..." : "Update Password"}</span>
                </button>
              </div>

              {/* Back to Sign In */}
              <div className="text-center pt-2 border-t border-slate-100 dark:border-slate-800/60">
                <Link
                  href="/login"
                  className="text-xs font-bold text-[#6c002c] dark:text-[#f87171] hover:underline inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign in</span>
                </Link>
              </div>
            </form>
          </div>
        </div>

        <div className="w-full text-center text-xs text-slate-500 dark:text-slate-400 space-y-1 pt-6">
          <p className="text-[11px]">Powered by</p>
          <p className="font-black text-sm text-[#6c002c] dark:text-[#f87171] tracking-wider">
            CEBAssist™
          </p>
          <p className="text-[11px] text-slate-400">
            © 2026 Electricity Distribution Lanka (Private) Limited
          </p>
          <div className="flex items-center justify-center gap-3 text-[11px] pt-1 text-slate-500">
            <span className="hover:underline cursor-pointer flex items-center gap-1">
              <Globe className="w-3 h-3" /> www.edl.lk
            </span>
            <span>•</span>
            <span className="hover:underline cursor-pointer flex items-center gap-1">
              <Mail className="w-3 h-3" /> Contact
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
