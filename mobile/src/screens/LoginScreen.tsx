import React, { useRef, useState } from "react";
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
import { loginApi } from "../services/api";
import { EDLCareLogo } from "../components/EDLCareLogo";

interface LoginProps {
  onLoginSuccess: (token: string, accountNum: string) => void;
  onNavigateToRegister: () => void;
  onNavigateToForgotPassword: () => void;
}

export const LoginScreen: React.FC<LoginProps> = ({
  onLoginSuccess,
  onNavigateToRegister,
  onNavigateToForgotPassword,
}) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [focusedField, setFocusedField] = useState<"username" | "password" | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const passwordInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const handleLogin = async () => {
    setErrorMessage(null);
    if (!username.trim()) {
      setErrorMessage("Please enter your account number, username or email.");
      return;
    }
    if (!password) {
      setErrorMessage("Please enter your password.");
      return;
    }

    setLoading(true);
    try {
      const res = await loginApi(username.trim(), password);
      onLoginSuccess(res.access_token, res.account_number);
    } catch (err: any) {
      const msg = err.message || "Invalid credentials. Please verify your details.";
      setErrorMessage(msg);
      Alert.alert("Sign In Failed", msg);
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (acc: string, pass: string = "demo123") => {
    setUsername(acc);
    setPassword(pass);
    setErrorMessage(null);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Mobile Top Curved Hero Header */}
        <View style={styles.heroBanner}>
          {/* Subtle decorative background accents */}
          <View style={styles.decorCircleTopRight} pointerEvents="none" />
          <View style={styles.decorCircleBottomLeft} pointerEvents="none" />

          <View style={styles.heroInner}>
            <View style={styles.logoWrapper}>
              <EDLCareLogo variant="badge" size={58} style={styles.logoBadge} />
            </View>

            <Text style={styles.heroTitle}>Welcome Back</Text>
            <Text style={styles.heroSubtitle}>
              Sign in to manage bills, usage &amp; power services
            </Text>
          </View>
        </View>

        {/* Centered Mobile-Proportioned Body */}
        <View style={styles.bodyWrapper}>
          <View style={styles.formCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Sign In</Text>
              <Text style={styles.cardSubtitle}>
                Use your EDLCare / CEBCare account number, username, or email
              </Text>
            </View>

            {/* Error Banner */}
            {errorMessage && (
              <View style={styles.errorBanner}>
                <Ionicons
                  name="alert-circle"
                  size={18}
                  color="#DC2626"
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.errorBannerText}>{errorMessage}</Text>
              </View>
            )}

            {/* Account / Username / Email Input */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Account Number / Username / Email</Text>
              <View
                style={[
                  styles.inputWrapper,
                  focusedField === "username" && styles.inputWrapperFocused,
                ]}
              >
                <Ionicons
                  name="person-outline"
                  size={19}
                  color={focusedField === "username" ? "#650B24" : "#94A3B8"}
                  style={styles.leadingIcon}
                />
                <TextInput
                  style={[
                    styles.input,
                    Platform.OS === "web" ? ({ outlineStyle: "none" } as any) : null,
                  ]}
                  value={username}
                  onChangeText={(t) => {
                    setUsername(t);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  onFocus={() => setFocusedField("username")}
                  onBlur={() => setFocusedField(null)}
                  placeholder="e.g. 0412345678 or email"
                  placeholderTextColor="#94A3B8"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="username"
                  textContentType="username"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordInputRef.current?.focus()}
                />
                {username.length > 0 && (
                  <TouchableOpacity
                    onPress={() => setUsername("")}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    style={styles.trailingBtn}
                  >
                    <Ionicons name="close-circle" size={18} color="#94A3B8" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Password</Text>
              <View
                style={[
                  styles.inputWrapper,
                  focusedField === "password" && styles.inputWrapperFocused,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={19}
                  color={focusedField === "password" ? "#650B24" : "#94A3B8"}
                  style={styles.leadingIcon}
                />
                <TextInput
                  ref={passwordInputRef}
                  style={[
                    styles.input,
                    Platform.OS === "web" ? ({ outlineStyle: "none" } as any) : null,
                  ]}
                  value={password}
                  onChangeText={(t) => {
                    setPassword(t);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                  secureTextEntry={!showPassword}
                  placeholder="Enter your password"
                  placeholderTextColor="#94A3B8"
                  autoComplete="password"
                  textContentType="password"
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={styles.trailingBtn}
                  accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color="#64748B"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Remember Me & Forgot Password Row */}
            <View style={styles.optionsRow}>
              <TouchableOpacity
                style={styles.rememberRow}
                activeOpacity={0.7}
                onPress={() => setRememberMe(!rememberMe)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                  {rememberMe && <Ionicons name="checkmark" size={12} color="#FFFFFF" />}
                </View>
                <Text style={styles.rememberText}>Remember me</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={onNavigateToForgotPassword}
                activeOpacity={0.7}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.forgotPasswordText}>Forgot password?</Text>
              </TouchableOpacity>
            </View>

            {/* Primary Sign In Button */}
            <TouchableOpacity
              style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
              activeOpacity={0.85}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <View style={styles.btnContentRow}>
                  <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
                  <Text style={styles.loginBtnText}>Signing in...</Text>
                </View>
              ) : (
                <View style={styles.btnContentRow}>
                  <Text style={styles.loginBtnText}>Sign In</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={18}
                    color="#FFFFFF"
                    style={{ marginLeft: 8 }}
                  />
                </View>
              )}
            </TouchableOpacity>

            {/* Quick Test Dummy Autofill */}
            <View style={styles.testDummyRow}>
              <TouchableOpacity
                style={styles.testDummyBtn}
                activeOpacity={0.7}
                onPress={() => fillDemoAccount("0412345678")}
              >
                <Ionicons
                  name="flask-outline"
                  size={13}
                  color="#64748B"
                  style={{ marginRight: 5 }}
                />
                <Text style={styles.testDummyBtnText}>Test Dummy</Text>
              </TouchableOpacity>
            </View>

            {/* Divider */}
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>New to EDLCare?</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Secondary Create Account Button */}
            <TouchableOpacity
              style={styles.registerBtn}
              activeOpacity={0.8}
              onPress={onNavigateToRegister}
            >
              <Ionicons
                name="person-add-outline"
                size={17}
                color="#650B24"
                style={{ marginRight: 7 }}
              />
              <Text style={styles.registerBtnText}>Create an Account</Text>
            </TouchableOpacity>
          </View>

          {/* Official Mobile App Footer */}
          <View style={styles.footer}>
            <View style={styles.securityBadge}>
              <Ionicons name="shield-checkmark-outline" size={14} color="#64748B" />
              <Text style={styles.securityText}>Secured EDLCare Customer Access</Text>
            </View>
            <Text style={styles.poweredBy}>
              Powered by <Text style={styles.poweredByBrand}>CEBAssist™</Text>
            </Text>
            <Text style={styles.copyright}>
              © 2026 Electricity Distribution Lanka (Pvt) Ltd
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F4F5F8",
  },
  scrollView: {
    flex: 1,
    backgroundColor: "#F4F5F8",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 96,
  },
  heroBanner: {
    backgroundColor: "#650B24",
    paddingTop: Platform.OS === "ios" ? 28 : 34,
    paddingHorizontal: 24,
    paddingBottom: 56,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: "hidden",
    alignItems: "center",
    shadowColor: "#4D071B",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 8,
  },
  decorCircleTopRight: {
    position: "absolute",
    top: -48,
    right: -38,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
  },
  decorCircleBottomLeft: {
    position: "absolute",
    bottom: -55,
    left: -45,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(245, 197, 24, 0.09)",
  },
  heroInner: {
    width: "100%",
    maxWidth: 420,
    alignItems: "center",
  },
  logoWrapper: {
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  logoBadge: {
    borderRadius: 18,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  heroSubtitle: {
    color: "rgba(255, 255, 255, 0.82)",
    fontSize: 13,
    marginTop: 5,
    textAlign: "center",
    lineHeight: 18,
  },
  bodyWrapper: {
    width: "100%",
    maxWidth: 430,
    alignSelf: "center",
    paddingHorizontal: 18,
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    marginTop: -32,
    borderRadius: 26,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 22,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 6,
    borderWidth: 1,
    borderColor: "rgba(15, 23, 42, 0.05)",
  },
  cardHeader: {
    marginBottom: 18,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: 0.1,
  },
  cardSubtitle: {
    fontSize: 12.5,
    color: "#64748B",
    marginTop: 4,
    lineHeight: 18,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12.5,
    color: "#B91C1C",
    fontWeight: "600",
    lineHeight: 17,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 12.5,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 7,
    marginLeft: 2,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 15,
    paddingHorizontal: 14,
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  inputWrapperFocused: {
    backgroundColor: "#FFFFFF",
    borderColor: "#650B24",
    shadowColor: "#650B24",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  leadingIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: "#0F172A",
    fontWeight: "500",
  },
  trailingBtn: {
    padding: 4,
    marginLeft: 4,
  },
  optionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
    marginBottom: 20,
  },
  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 19,
    height: 19,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  checkboxChecked: {
    backgroundColor: "#650B24",
    borderColor: "#650B24",
  },
  rememberText: {
    fontSize: 12.5,
    color: "#475569",
    fontWeight: "600",
  },
  forgotPasswordText: {
    fontSize: 12.5,
    color: "#650B24",
    fontWeight: "700",
  },
  loginBtn: {
    backgroundColor: "#650B24",
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#650B24",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 4,
  },
  loginBtnDisabled: {
    opacity: 0.72,
  },
  btnContentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  loginBtnText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15.5,
    letterSpacing: 0.3,
  },
  testDummyRow: {
    alignItems: "center",
    marginTop: 14,
  },
  testDummyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  testDummyBtnText: {
    fontSize: 11.5,
    color: "#64748B",
    fontWeight: "600",
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E2E8F0",
  },
  dividerText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "600",
    marginHorizontal: 12,
  },
  registerBtn: {
    height: 48,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: "rgba(101, 11, 36, 0.28)",
    backgroundColor: "#FDF2F5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  registerBtnText: {
    color: "#650B24",
    fontSize: 14,
    fontWeight: "700",
  },
  footer: {
    alignItems: "center",
    marginTop: 24,
    paddingHorizontal: 12,
  },
  securityBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 8,
  },
  securityText: {
    fontSize: 11.5,
    color: "#64748B",
    fontWeight: "600",
  },
  poweredBy: {
    fontSize: 11.5,
    color: "#94A3B8",
    marginBottom: 2,
  },
  poweredByBrand: {
    color: "#650B24",
    fontWeight: "800",
  },
  copyright: {
    fontSize: 11,
    color: "#94A3B8",
    textAlign: "center",
  },
});
