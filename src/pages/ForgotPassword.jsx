
import React, { useState } from "react";
import {
  Box,
  Button,
  Container,
  Paper,
  Stack,
  TextField,
  Typography,
  InputAdornment,
  CircularProgress,
} from "@mui/material";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockResetOutlinedIcon from "@mui/icons-material/LockResetOutlined";
import VpnKeyOutlinedIcon from "@mui/icons-material/VpnKeyOutlined";
import { Link as RouterLink, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Swal from "sweetalert2";
import { apiRequest } from "../services/api";

const API_URL = "/api";

// Step 1: Email validation
const emailSchema = z.object({
  email: z.string().email("Please enter a valid email"),
});

// Step 2: OTP validation
const otpSchema = z.object({
  otp: z.string().length(6, "OTP must be 6 digits").regex(/^\d+$/, "OTP must contain only numbers"),
});

// Step 3: New password validation
const passwordSchema = z
  .object({
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register: registerEmail,
    handleSubmit: handleEmailSubmit,
    formState: { errors: emailErrors },
  } = useForm({
    resolver: zodResolver(emailSchema),
  });

  const {
    register: registerOtp,
    handleSubmit: handleOtpSubmit,
    formState: { errors: otpErrors },
  } = useForm({
    resolver: zodResolver(otpSchema),
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
  } = useForm({
    resolver: zodResolver(passwordSchema),
  });

  // Step 1: Send OTP
  const onSendOtp = async (data) => {
    try {
      setLoading(true);

      const result = await apiRequest(`${API_URL}/forgot-password`, {
        method: "POST",
        body: JSON.stringify({ email: data.email.trim().toLowerCase() }),
      });

      if (result.success) {
        setEmail(data.email.trim().toLowerCase());
        await Swal.fire({
          icon: "success",
          title: "OTP Sent",
          text: result.message,
        });
        setStep(2);
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: result.message,
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const onVerifyOtp = async (data) => {
    try {
      setLoading(true);

      const result = await apiRequest(`${API_URL}/verify-otp`, {
        method: "POST",
        body: JSON.stringify({
          email,
          otp: data.otp,
        }),
      });


      if (result.success) {
        setResetToken(result.resetToken);

        await Swal.fire({
          icon: "success",
          title: "OTP Verified",
          text: result.message,
        });

        setStep(3);
      } else {
        Swal.fire({
          icon: "error",
          title: "Invalid OTP",
          text: result.message,
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Reset Password
  const onResetPassword = async (data) => {
    try {
      setLoading(true);

      const result = await apiRequest(`${API_URL}/reset-password`, {
        method: "POST",
        body: JSON.stringify({
          email,
          resetToken,
          newPassword: data.password,
        }),
      });


      if (result.success) {
        await Swal.fire({
          icon: "success",
          title: "Password Reset Successful",
          text: result.message,
        });

        navigate("/login");
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: result.message,
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #e3f2fd, #f5f7fa)",
        py: 3,
      }}
    >
      <Container maxWidth="xs">
        <Paper
          elevation={4}
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: 3,
          }}
        >
          <Stack spacing={2.5}>
            <Box textAlign="center">
              <LockResetOutlinedIcon
                sx={{ fontSize: 48, color: "primary.main" }}
              />

              <Typography variant="h5" fontWeight={700}>
                Forgot Password
              </Typography>

              <Typography color="text.secondary" variant="body2" mt={1}>
                {step === 1 && "Enter your registered email address."}
                {step === 2 && `Enter the 6-digit OTP sent to ${email}.`}
                {step === 3 && "Create your new password."}
              </Typography>
            </Box>

            {/* Step 1: Email */}
            {step === 1 && (
              <Box
                component="form"
                onSubmit={handleEmailSubmit(onSendOtp)}
              >
                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    label="Email Address"
                    placeholder="Enter your email"
                    {...registerEmail("email")}
                    error={!!emailErrors.email}
                    helperText={emailErrors.email?.message}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailOutlinedIcon />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />

                  <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    size="large"
                  >
                    {loading ? <CircularProgress size={24} color="inherit" /> : "Send OTP"}
                  </Button>
                </Stack>
              </Box>
            )}

            {/* Step 2: OTP */}
            {step === 2 && (
              <Box
                component="form"
                onSubmit={handleOtpSubmit(onVerifyOtp)}
              >
                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    label="Enter OTP"
                    placeholder="6-digit OTP"
                    inputProps={{ maxLength: 6, inputMode: "numeric" }}
                    {...registerOtp("otp")}
                    error={!!otpErrors.otp}
                    helperText={otpErrors.otp?.message}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <VpnKeyOutlinedIcon />
                          </InputAdornment>
                        ),
                      },
                    }}
                  />

                  <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    size="large"
                  >
                    {loading ? <CircularProgress size={24} color="inherit" /> : "Verify OTP"}
                  </Button>

                  <Button
                    color="inherit"
                    onClick={() => setStep(1)}
                  >
                    Change Email
                  </Button>
                </Stack>
              </Box>
            )}

            {/* Step 3: New Password */}
            {step === 3 && (
              <Box
                component="form"
                onSubmit={handlePasswordSubmit(onResetPassword)}
              >
                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    type="password"
                    label="New Password"
                    {...registerPassword("password")}
                    error={!!passwordErrors.password}
                    helperText={passwordErrors.password?.message}
                  />

                  <TextField
                    fullWidth
                    type="password"
                    label="Confirm New Password"
                    {...registerPassword("confirmPassword")}
                    error={!!passwordErrors.confirmPassword}
                    helperText={passwordErrors.confirmPassword?.message}
                  />

                  <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    size="large"
                  >
                    {loading ? <CircularProgress size={24} color="inherit" /> : "Reset Password"}
                  </Button>
                </Stack>
              </Box>
            )}

            <Typography textAlign="center" variant="body2">
              Remember your password?{" "}
              <Typography
                component={RouterLink}
                to="/login"
                color="primary"
                fontWeight={600}
                sx={{ textDecoration: "none" }}
              >
                Login
              </Typography>
            </Typography>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
};

export default ForgotPassword;
