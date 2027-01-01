import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  CircularProgress,
  Link,
  Divider,
  IconButton,
  InputAdornment,
  Alert,
} from "@mui/material";
import {
  PhonelinkLock as MfaIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  VpnKey as BackupKeyIcon,
  ArrowBack as ArrowBackIcon,
} from "@mui/icons-material";
import { api } from "../../../config/api";
import { useTheme } from "../../../hooks/useTheme";
import { useTranslation } from "../../../hooks/useTranslation";
import ToastNotification from "../../../shared/ui/feedback/ToastNotification";
import {
  LOGIN_REQUEST,
  LOGIN_SUCCESS,
  LOGIN_FAILURE,
  GET_PROFILE_SUCCESS,
} from "../../../Redux/Auth/auth.actionType";

const MfaVerification = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const inputRefs = useRef([]);

  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isBackupCode, setIsBackupCode] = useState(false);
  const [backupCodeValue, setBackupCodeValue] = useState("");
  const [showBackupCode, setShowBackupCode] = useState(false);
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const mfaToken = location.state?.mfaToken;
  const email = location.state?.email;

  useEffect(() => {

    if (!mfaToken) {
      setNotification({
        open: true,
        message: t("mfa.verification.sessionExpired"),
        severity: "warning",
      });
      navigate("/login");
      return;
    }

    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [mfaToken, navigate, t]);

  const handleDigitChange = (index, value) => {

    if (value && !/^\d$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    setError("");

    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }

    if (value && index === 5) {
      const fullCode = newCode.join("");
      if (fullCode.length === 6) {
        verifyCode(fullCode, false);
      }
    }
  };

  const handleKeyDown = (index, e) => {

    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }

    if (e.key === "v" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      navigator.clipboard.readText().then((text) => {
        const digits = text.replace(/\D/g, "").slice(0, 6);
        if (digits.length === 6) {
          const newCode = digits.split("");
          setCode(newCode);
          verifyCode(digits, false);
        }
      });
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (pastedData) {
      const newCode = pastedData.split("");
      while (newCode.length < 6) newCode.push("");
      setCode(newCode);
      if (pastedData.length === 6) {
        verifyCode(pastedData, false);
      }
    }
  };

  const verifyCode = async (codeValue, useBackupCode) => {
    try {
      setLoading(true);
      setError("");

      dispatch({ type: LOGIN_REQUEST });

      const response = await api.post("/auth/mfa/verify", {
        mfaToken: mfaToken,
        otp: codeValue,
        isBackupCode: useBackupCode,
      });

      if (response.data.jwt) {

        localStorage.setItem("jwt", response.data.jwt);

        dispatch({
          type: LOGIN_SUCCESS,
          payload: response.data.jwt,
        });

        const profileResponse = await api.get("/api/user/profile", {
          headers: { Authorization: `Bearer ${response.data.jwt}` },
        });

        dispatch({
          type: GET_PROFILE_SUCCESS,
          payload: profileResponse.data,
        });

        setNotification({
          open: true,
          message: t("mfa.verification.loginSuccess"),
          severity: "success",
        });
        const currentMode = String(
          profileResponse.data?.currentMode || "",
        ).toUpperCase();
        const roles = profileResponse.data?.roles || [];
        const isAdmin =
          currentMode === "ADMIN" ||
          roles.some((role) =>
            ["ADMIN", "ROLE_ADMIN"].includes(String(role).toUpperCase()),
          );
        setTimeout(
          () => navigate(isAdmin ? "/admin/dashboard" : "/dashboard", { replace: true }),
          1200,
        );
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.response?.data?.details ||
        "Invalid authentication code. Check the code and try again.";
      setError(errorMessage);
      dispatch({ type: LOGIN_FAILURE, payload: errorMessage });

      setNotification({
        open: true,
        message: errorMessage,
        severity: "error",
      });

      if (!useBackupCode) {
        setCode(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();
      }

      const isExpiredSession = /expired|session|token/i.test(errorMessage);
      if (error.response?.status === 401 && isExpiredSession) {
        setNotification({
          open: true,
          message: t("mfa.verification.sessionExpired"),
          severity: "warning",
        });
        setTimeout(() => navigate("/login"), 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBackupCodeSubmit = (e) => {
    e.preventDefault();
    const normalizedCode = backupCodeValue.replace(/-/g, "").toUpperCase();
    if (normalizedCode.length === 8) {
      verifyCode(normalizedCode, true);
    } else {
      const errorMsg = t("mfa.verification.backupCodeFormat");
      setError(errorMsg);
      setNotification({
        open: true,
        message: errorMsg,
        severity: "warning",
      });
    }
  };

  const toggleBackupCodeMode = () => {
    setIsBackupCode(!isBackupCode);
    setError("");
    setCode(["", "", "", "", "", ""]);
    setBackupCodeValue("");
  };

  const handleBackToLogin = () => {
    navigate("/login");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#000000",
        p: 2,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          maxWidth: 450,
          width: "100%",
          p: 4,
          borderRadius: 3,
          backgroundColor: colors.cardBackground,
          border: "1px solid var(--color-border-color)",
          textAlign: "center",
        }}
      >

        <MfaIcon sx={{ fontSize: 60, color: colors.primary, mb: 2 }} />
        <Typography
          variant="h5"
          fontWeight="bold"
          gutterBottom
          sx={{ color: "var(--color-primary-text)" }}
        >
          {t("mfa.verification.title")}
        </Typography>
        <Typography sx={{ mb: 3, color: "var(--color-secondary-text)" }}>
          {isBackupCode
            ? t("mfa.verification.backupSubtitle")
            : t("mfa.verification.subtitle")}
        </Typography>

        {email && (
          <Typography
            variant="body2"
            sx={{
              mb: 3,
              color: "var(--color-secondary-text)",
              backgroundColor: colors.hover,
              py: 1,
              px: 2,
              borderRadius: 1,
            }}
          >
            {t("mfa.verification.signingInAs")}{" "}
            <strong style={{ color: "var(--color-primary-text)" }}>{email}</strong>
          </Typography>
        )}

        {error && (
          <Alert severity="error" role="alert" sx={{ mb: 2, textAlign: "left" }}>
            {error}
          </Alert>
        )}

        {!isBackupCode ? (
          <Box sx={{ mb: 3 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                gap: 1,
                mb: 2,
              }}
              onPaste={handlePaste}
            >
              {code.map((digit, index) => (
                <TextField
                  key={index}
                  inputRef={(el) => (inputRefs.current[index] = el)}
                  value={digit}
                  onChange={(e) => handleDigitChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  inputProps={{
                    maxLength: 1,
                    style: {
                      textAlign: "center",
                      fontSize: "1.5rem",
                      fontFamily: "monospace",
                      padding: "12px",
                      width: "40px",
                      color: "var(--color-primary-text)",
                    },
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      backgroundColor: colors.hover,
                      "& fieldset": {
                        borderColor: "var(--color-border-color)",
                      },
                      "&:hover fieldset": {
                        borderColor: colors.primary,
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: colors.primary,
                      },
                    },
                  }}
                  disabled={loading}
                  autoComplete="off"
                />
              ))}
            </Box>
            <Typography variant="caption" sx={{ color: "var(--color-secondary-text)" }}>
              {t("mfa.verification.codeRefreshes")}
            </Typography>
          </Box>
        ) : (

          <Box
            component="form"
            onSubmit={handleBackupCodeSubmit}
            sx={{ mb: 3 }}
          >
            <TextField
              fullWidth
              value={backupCodeValue}
              onChange={(e) => {

                let value = e.target.value
                  .toUpperCase()
                  .replace(/[^A-Z0-9]/g, "");
                if (value.length > 4) {
                  value = value.slice(0, 4) + "-" + value.slice(4, 8);
                }
                setBackupCodeValue(value);
                setError("");
              }}
              placeholder="XXXX-XXXX"
              inputProps={{
                maxLength: 9,
                style: {
                  textAlign: "center",
                  fontSize: "1.5rem",
                  letterSpacing: "0.3rem",
                  fontFamily: "monospace",
                },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowBackupCode(!showBackupCode)}
                      sx={{ color: "var(--color-secondary-text)" }}
                    >
                      {showBackupCode ? (
                        <VisibilityOffIcon />
                      ) : (
                        <VisibilityIcon />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 2,
                "& .MuiOutlinedInput-root": {
                  backgroundColor: colors.hover,
                  "& fieldset": {
                    borderColor: "var(--color-border-color)",
                  },
                  "&:hover fieldset": {
                    borderColor: colors.primary,
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: colors.primary,
                  },
                },
                "& .MuiInputBase-input": {
                  color: "var(--color-primary-text)",
                },
              }}
              type={showBackupCode ? "text" : "password"}
              disabled={loading}
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={
                loading || backupCodeValue.replace(/-/g, "").length !== 8
              }
              startIcon={
                loading ? <CircularProgress size={20} /> : <BackupKeyIcon />
              }
              sx={{
                backgroundColor: colors.primary,
                "&:hover": {
                  backgroundColor: colors.primary,
                  opacity: 0.9,
                },
              }}
            >
              {loading
                ? t("mfa.verification.verifying")
                : t("mfa.verification.useBackupCode")}
            </Button>
          </Box>
        )}

        {!isBackupCode && (
          <Button
            variant="contained"
            fullWidth
            onClick={() => verifyCode(code.join(""), false)}
            disabled={loading || code.join("").length !== 6}
            startIcon={loading ? <CircularProgress size={20} /> : null}
            sx={{
              mb: 2,
              backgroundColor: colors.primary,
              "&:hover": {
                backgroundColor: colors.primary,
                opacity: 0.9,
              },
              "&.Mui-disabled": {
                backgroundColor: colors.border,
                color: "var(--color-secondary-text)",
              },
            }}
          >
            {loading
              ? t("mfa.verification.verifying")
              : t("mfa.verification.verify")}
          </Button>
        )}

        <Divider sx={{ my: 2, borderColor: "var(--color-border-color)" }} />

        <Box>
          <Link
            component="button"
            variant="body2"
            onClick={toggleBackupCodeMode}
            sx={{
              cursor: "pointer",
              display: "block",
              mb: 1,
              color: colors.primary,
              textDecoration: "none",
              "&:hover": {
                textDecoration: "underline",
              },
            }}
          >
            {isBackupCode
              ? t("mfa.verification.useAuthenticator")
              : t("mfa.verification.lostAccess")}
          </Link>

          <Link
            component="button"
            variant="body2"
            onClick={handleBackToLogin}
            sx={{
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 0.5,
              color: colors.primary,
              textDecoration: "none",
              "&:hover": {
                textDecoration: "underline",
              },
            }}
          >
            <ArrowBackIcon fontSize="small" />
            {t("mfa.verification.backToLogin")}
          </Link>
        </Box>
      </Paper>
      <ToastNotification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        onClose={() => setNotification((current) => ({ ...current, open: false }))}
      />
    </Box>
  );
};

export default MfaVerification;
