import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { resetPasswordApi } from "../services/api";
import { EDLCareLogo } from "../components/EDLCareLogo";

interface ForgotPasswordProps {
  onNavigateToLogin: () => void;
}

export const ForgotPasswordScreen: React.FC<ForgotPasswordProps> = ({
  onNavigateToLogin,
}) => {
  const [identifier, setIdentifier] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!identifier.trim()) {
      errors.identifier = "Enter your account number, username, email, or phone.";
    }

    if (!newPassword) {
      errors.newPassword = "New password is required.";
    } else if (newPassword.length < 6) {
      errors.newPassword = "Password must be at least 6 characters long.";
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your new password.";
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleResetPassword = async () => {
    setErrorMessage(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await resetPasswordApi(identifier.trim(), newPassword, confirmPassword);
      Alert.alert(
        "Password Updated",
        res.message || "Your password has been updated successfully. You can now sign in with your new password.",
        [
          {
            text: "Sign In",
            onPress: onNavigateToLogin,
          },
        ]
      );
    } catch (err: any) {
      const msg = err.message || "Unable to update password. Please verify your details.";
      setErrorMessage(msg);
      Alert.alert("Password Reset Failed", msg);
    } finally {
      setLoading(false);
    }
  };

  const hasMinLength = newPassword.length >= 6;
  const hasLetter = /[a-zA-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const passwordsMatch = confirmPassword.length > 0 && newPassword === confirmPassword;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#F4F4F7" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header Banner */}
        <View style={styles.topMaroonBanner}>
          <View style={styles.logoWrapper}>
            <EDLCareLogo variant="badge" size={64} style={styles.logoBadge} />
          </View>
          <Text style={styles.bannerSubtitle}>Electricity Distribution Lanka</Text>
          <Text style={styles.bannerTitle}>Reset Password</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.cardTitle}>Set a New Password</Text>
          <Text style={styles.cardSubtitle}>
            Enter your Account Number, Username, Email, or Phone Number to update your password.
          </Text>

          {errorMessage && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color="#DC2626" style={{ marginRight: 6 }} />
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          )}

          {/* Identifier Input */}
          <Text style={styles.label}>Account Number, Username, Email or Phone *</Text>
          <View style={[styles.inputWrapper, fieldErrors.identifier ? styles.inputErrorBorder : null]}>
            <Ionicons name="person-outline" size={18} color="#9CA3AF" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.input}
              value={identifier}
              onChangeText={(t) => {
                setIdentifier(t);
                if (fieldErrors.identifier) setFieldErrors((p) => ({ ...p, identifier: "" }));
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="e.g. 0412345678 or name@example.com"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          {fieldErrors.identifier ? <Text style={styles.fieldErrorText}>{fieldErrors.identifier}</Text> : null}

          {/* New Password Input */}
          <Text style={styles.label}>New Password (Min. 6 Characters) *</Text>
          <View style={[styles.inputWrapper, fieldErrors.newPassword ? styles.inputErrorBorder : null]}>
            <Ionicons name="lock-closed-outline" size={18} color="#9CA3AF" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.input}
              value={newPassword}
              onChangeText={(t) => {
                setNewPassword(t);
                if (fieldErrors.newPassword) setFieldErrors((p) => ({ ...p, newPassword: "" }));
                if (errorMessage) setErrorMessage(null);
              }}
              secureTextEntry={!showNewPassword}
              placeholder="Enter new password"
              placeholderTextColor="#9CA3AF"
            />
            <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)} style={styles.eyeBtn}>
              <Ionicons
                name={showNewPassword ? "eye-off-outline" : "eye-outline"}
                size={18}
                color="#64748B"
              />
            </TouchableOpacity>
          </View>
          {fieldErrors.newPassword ? <Text style={styles.fieldErrorText}>{fieldErrors.newPassword}</Text> : null}

          {/* Password Strength Indicators */}
          <View style={styles.strengthRow}>
            <View style={styles.strengthPill}>
              <Ionicons
                name={hasMinLength ? "checkmark-circle" : "ellipse-outline"}
                size={12}
                color={hasMinLength ? "#10B981" : "#94A3B8"}
              />
              <Text style={[styles.strengthText, hasMinLength && styles.strengthTextActive]}>6+ chars</Text>
            </View>
            <View style={styles.strengthPill}>
              <Ionicons
                name={hasLetter ? "checkmark-circle" : "ellipse-outline"}
                size={12}
                color={hasLetter ? "#10B981" : "#94A3B8"}
              />
              <Text style={[styles.strengthText, hasLetter && styles.strengthTextActive]}>Letters</Text>
            </View>
            <View style={styles.strengthPill}>
              <Ionicons
                name={hasNumber ? "checkmark-circle" : "ellipse-outline"}
                size={12}
                color={hasNumber ? "#10B981" : "#94A3B8"}
              />
              <Text style={[styles.strengthText, hasNumber && styles.strengthTextActive]}>Numbers</Text>
            </View>
          </View>

          {/* Confirm Password Input */}
          <Text style={styles.label}>Confirm New Password *</Text>
          <View style={[styles.inputWrapper, fieldErrors.confirmPassword ? styles.inputErrorBorder : null]}>
            <Ionicons name="lock-closed-outline" size={18} color="#9CA3AF" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.input}
              value={confirmPassword}
              onChangeText={(t) => {
                setConfirmPassword(t);
                if (fieldErrors.confirmPassword) setFieldErrors((p) => ({ ...p, confirmPassword: "" }));
                if (errorMessage) setErrorMessage(null);
              }}
              secureTextEntry={!showConfirmPassword}
              placeholder="Re-enter new password"
              placeholderTextColor="#9CA3AF"
            />
            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeBtn}>
              <Ionicons
                name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                size={18}
                color="#64748B"
              />
            </TouchableOpacity>
          </View>
          {fieldErrors.confirmPassword ? (
            <Text style={styles.fieldErrorText}>{fieldErrors.confirmPassword}</Text>
          ) : passwordsMatch ? (
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
              <Ionicons name="checkmark-circle" size={14} color="#10B981" style={{ marginRight: 4 }} />
              <Text style={{ fontSize: 11, color: "#10B981", fontWeight: "600" }}>Passwords match</Text>
            </View>
          ) : null}

          {/* Update Password Button */}
          <TouchableOpacity
            style={styles.submitBtn}
            activeOpacity={0.85}
            onPress={handleResetPassword}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="key-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.submitBtnText}>Update Password</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Back to Login */}
          <TouchableOpacity style={styles.backLink} onPress={onNavigateToLogin}>
            <Ionicons name="arrow-back-outline" size={15} color="#650B24" style={{ marginRight: 5 }} />
            <Text style={styles.backLinkText}>Back to Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F4F7",
  },
  topMaroonBanner: {
    backgroundColor: "#650B24",
    paddingTop: Platform.OS === "ios" ? 20 : 24,
    paddingHorizontal: 20,
    paddingBottom: 38,
    alignItems: "center",
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  logoWrapper: {
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  logoBadge: {
    borderRadius: 16,
  },
  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold",
    letterSpacing: 0.3,
  },
  bannerSubtitle: {
    color: "rgba(255, 255, 255, 0.85)",
    fontSize: 12,
    marginTop: 2,
    fontWeight: "500",
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginTop: -22,
    borderRadius: 24,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.04)",
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#1E293B",
  },
  cardSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    marginBottom: 14,
    lineHeight: 16,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    borderColor: "#FCA5A5",
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12,
    color: "#DC2626",
    fontWeight: "600",
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 5,
    marginTop: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4F4F7",
    borderRadius: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.06)",
  },
  inputErrorBorder: {
    borderColor: "#EF4444",
    backgroundColor: "#FEF2F2",
  },
  fieldErrorText: {
    fontSize: 11,
    color: "#EF4444",
    marginTop: 3,
    marginLeft: 2,
    fontWeight: "500",
  },
  input: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 13.5,
    color: "#1E293B",
  },
  eyeBtn: {
    padding: 6,
  },
  strengthRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 6,
    marginBottom: 4,
  },
  strengthPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  strengthText: {
    fontSize: 10.5,
    color: "#94A3B8",
    fontWeight: "500",
  },
  strengthTextActive: {
    color: "#10B981",
    fontWeight: "700",
  },
  submitBtn: {
    backgroundColor: "#650B24",
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 18,
    shadowColor: "#650B24",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  submitBtnText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 14,
  },
  backLink: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0, 0, 0, 0.05)",
  },
  backLinkText: {
    fontSize: 13,
    color: "#650B24",
    fontWeight: "bold",
  },
});
