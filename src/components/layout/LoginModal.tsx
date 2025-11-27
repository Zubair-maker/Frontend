"use client";

import { useEffect, useRef, useState } from "react";
import { X, ChevronLeft, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { signup, login, resendOTP, verifyOTP, clearError } from "@/store/slices/authSlice";
import { authAPI } from "@/lib/api/auth";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOTPRequired?: (email: string, password: string) => void;
}

export default function LoginModal({
  isOpen,
  onClose,
  onOTPRequired,
}: LoginModalProps) {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const modalRef = useRef<HTMLDivElement>(null);
  const isLoginInProgressRef = useRef(false); // Prevent duplicate login API calls
  const [showEmailForm, setShowEmailForm] = useState(true); // Default to showing email form
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showSignupForm, setShowSignupForm] = useState(false);
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const [showConfirmationCode, setShowConfirmationCode] = useState(false);
  const [confirmationCode, setConfirmationCode] = useState(["", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(60);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isVerifyingOTP, setIsVerifyingOTP] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false);
  const [forgotPasswordError, setForgotPasswordError] = useState<string | null>(null);
  const [forgotPasswordSuccess, setForgotPasswordSuccess] = useState(false);

  // Reset form when modal closes and show email form when modal opens
  useEffect(() => {
    if (!isOpen) {
      // Reset all states when modal closes
      setShowEmailForm(true);
      setShowForgotPassword(false);
      setShowSignupForm(false);
      setShowCreatePassword(false);
      setShowConfirmationCode(false);
      setEmail("");
      setPassword("");
      setForgotPasswordEmail("");
      setSignupName("");
      setSignupEmail("");
      setSignupPassword("");
      setConfirmPassword("");
      setConfirmationCode(["", "", "", ""]);
      setShowPassword(false);
      setShowSignupPassword(false);
      setShowConfirmPassword(false);
      setResendTimer(60);
      setIsVerifyingOTP(false);
      setShowSuccessMessage(false);
      isLoginInProgressRef.current = false; // Reset login progress ref
      setForgotPasswordError(null);
      setForgotPasswordSuccess(false);
      setForgotPasswordLoading(false);
      dispatch(clearError());
    } else {
      // When modal opens, show email login form directly
      setShowEmailForm(true);
      setShowForgotPassword(false);
      setShowSignupForm(false);
      setShowCreatePassword(false);
      setShowConfirmationCode(false);
      setShowSuccessMessage(false);
      setForgotPasswordError(null);
      setForgotPasswordSuccess(false);
      setForgotPasswordLoading(false);
      dispatch(clearError());
    }
  }, [isOpen, dispatch]);

  // Close modal on Escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  // Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Resend timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (showConfirmationCode && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [showConfirmationCode, resendTimer]);

  // Auto-verify OTP when all 4 digits are entered
  useEffect(() => {
    const otpCode = confirmationCode.join('');
    if (otpCode.length === 4 && showConfirmationCode && signupEmail && !isLoading && !isVerifyingOTP) {
      setIsVerifyingOTP(true);
      const verifyEmailOTP = async () => {
        try {
          const result = await dispatch(verifyOTP({ email: signupEmail, otp: otpCode })).unwrap();
          // On successful verification, show login form
          if (result.user && result.user.emailVerified) {
            // Show success message briefly
            setShowSuccessMessage(true);
            // Wait a moment to show success, then switch to login form
            setTimeout(() => {
              // Clear OTP form state
              setConfirmationCode(["", "", "", ""]);
              setShowConfirmationCode(false);
              setShowSuccessMessage(false);
              // Show login form with pre-filled email
              setEmail(signupEmail);
              setShowEmailForm(true);
              setIsVerifyingOTP(false);
              // Clear any errors
              dispatch(clearError());
            }, 1500);
          }
        } catch (error) {
          // Error is handled by Redux and displayed in the error message
          console.error('OTP verification error:', error);
          // Clear the OTP code on error
          setConfirmationCode(["", "", "", ""]);
          setIsVerifyingOTP(false);
          // Focus back to first input
          setTimeout(() => {
            const firstInput = document.getElementById('code-input-0');
            firstInput?.focus();
          }, 100);
        }
      };
      verifyEmailOTP();
    }
  }, [confirmationCode, showConfirmationCode, signupEmail, dispatch, isLoading, isVerifyingOTP]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div
        ref={modalRef}
        className="relative w-full max-w-md mx-4 bg-white rounded-lg shadow-2xl transform transition-all"
      >
        {/* Close Button - Top Right */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 hover:bg-gray-100 rounded-full transition-colors z-10 cursor-pointer"
          aria-label="Close modal"
        >
          <X className="h-5 w-5 text-gray-600" />
        </button>

        {/* Content */}
        <div className="p-6 pt-8">
          {showConfirmationCode ? (
            /* Confirmation Code Form */
            <>
              {/* Header with Back Button, Title, and Close */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={() => {
                    setShowConfirmationCode(false);
                    setShowCreatePassword(true);
                  }}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                  aria-label="Go back"
                >
                  <ChevronLeft className="h-5 w-5 text-gray-600" />
                </button>
                <h2 className="text-xl font-bold text-gray-900 flex-1 text-center">
                  Enter your confirmation code
                </h2>
                <div className="w-6"></div> {/* Spacer for centering */}
              </div>

              {/* Instructions */}
              <p className="text-sm text-gray-700 mb-6 text-center">
                Enter the 4-digit code sent to {signupEmail || "your email"}
              </p>

              {/* Success Message */}
              {showSuccessMessage && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-600 text-center">Email verified successfully! Redirecting to login...</p>
                </div>
              )}

              {/* Loading Message */}
              {!showSuccessMessage && isLoading && confirmationCode.join('').length === 4 && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-600 text-center">Verifying code...</p>
                </div>
              )}

              {/* Error Message */}
              {error && !showSuccessMessage && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              {/* Code Input Fields */}
              <div className="flex gap-3 justify-center mb-6">
                {confirmationCode.map((digit, index) => (
                  <input
                    key={index}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    disabled={isLoading}
                    onChange={(e) => {
                      if (isLoading) return;
                      const value = e.target.value.replace(/[^0-9]/g, "");
                      if (value.length <= 1) {
                        const newCode = [...confirmationCode];
                        newCode[index] = value;
                        setConfirmationCode(newCode);
                        
                        // Auto-focus next input
                        if (value && index < 3) {
                          const nextInput = document.getElementById(`code-input-${index + 1}`);
                          nextInput?.focus();
                        }
                      }
                    }}
                    onKeyDown={(e) => {
                      if (isLoading) return;
                      if (e.key === "Backspace" && !confirmationCode[index] && index > 0) {
                        const prevInput = document.getElementById(`code-input-${index - 1}`);
                        prevInput?.focus();
                      }
                    }}
                    id={`code-input-${index}`}
                    className={cn(
                      "w-14 h-14 text-center text-2xl font-semibold border-2 rounded-lg focus:outline-none focus:ring-2 transition-colors",
                      isLoading
                        ? "border-gray-300 bg-gray-100 cursor-not-allowed opacity-60"
                        : digit
                        ? "border-[#00A862] focus:ring-[#00A862]"
                        : "border-gray-300 focus:ring-[#00A862] focus:border-[#00A862]"
                    )}
                  />
                ))}
              </div>

              {/* Resend Code */}
              <div className="text-center">
                {resendTimer > 0 ? (
                  <p className="text-xs text-gray-500 mb-2">
                    After {resendTimer} seconds you can
                  </p>
                ) : null}
                <button
                  onClick={async () => {
                    if (resendTimer === 0) {
                      try {
                        await dispatch(resendOTP(signupEmail)).unwrap();
                        setResendTimer(60);
                      } catch (error) {
                        console.error('Resend OTP error:', error);
                      }
                    }
                  }}
                  disabled={resendTimer > 0 || isLoading}
                  className={cn(
                    "text-sm font-semibold transition-colors",
                    resendTimer > 0 || isLoading
                      ? "text-gray-400 cursor-not-allowed"
                      : "text-gray-900 hover:text-[#00A862] cursor-pointer"
                  )}
                >
                  Resend Code by Email
                </button>
              </div>
            </>
          ) : showCreatePassword ? (
            /* Create Password Form */
            <>
              {/* Header with Back Button, Title, and Close */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={() => {
                    setShowCreatePassword(false);
                    setShowSignupForm(true);
                  }}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                  aria-label="Go back"
                >
                  <ChevronLeft className="h-5 w-5 text-gray-600" />
                </button>
                <h2 className="text-xl font-bold text-gray-900 flex-1 text-center">
                  Create a password
                </h2>
                <div className="w-6"></div> {/* Spacer for centering */}
              </div>

              {/* Instructional Text */}
              <p className="text-sm text-gray-700 mb-6 text-center">
                To secure your account and log in faster, choose a strong password you haven't used before.
              </p>

              {/* Password Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Input
                    type={showSignupPassword ? "text" : "password"}
                    placeholder="Enter password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A862] focus:border-[#00A862]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignupPassword(!showSignupPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
                  >
                    {showSignupPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm Password Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Enter password again"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A862] focus:border-[#00A862]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Legal Disclaimer */}
              <p className="text-xs text-gray-600 mb-6 text-center">
                By tapping on Agree and Create Account, you agree to{" "}
                <a href="#" className="text-[#00A862] hover:underline">
                  Bayut's Terms and Conditions
                </a>{" "}
                and{" "}
                <a href="#" className="text-[#00A862] hover:underline">
                  Privacy Policy
                </a>
              </p>

              {/* Error Message */}
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              {/* Agree and Create Account Button */}
              <Button
                className={cn(
                  "w-full h-12 cursor-pointer mb-6",
                  signupPassword.trim() && confirmPassword.trim() && signupPassword === confirmPassword && !isLoading
                    ? "bg-[#00A862] text-white hover:bg-[#008a52]"
                    : "bg-gray-200 text-gray-900 hover:bg-gray-300"
                )}
                onClick={async () => {
                  if (signupPassword.trim() && confirmPassword.trim() && signupPassword === confirmPassword) {
                    try {
                      // Call signup API
                      await dispatch(signup({
                        email: signupEmail,
                        password: signupPassword,
                        name: signupName,
                      })).unwrap();
                      
                      // On success, show confirmation code form
                      setShowConfirmationCode(true);
                      setShowCreatePassword(false);
                      // Start resend timer
                      setResendTimer(60);
                    } catch (error) {
                      // Error is handled by Redux and displayed above
                      console.error('Signup error:', error);
                    }
                  }
                }}
                disabled={!signupPassword.trim() || !confirmPassword.trim() || signupPassword !== confirmPassword || isLoading}
              >
                {isLoading ? "Creating Account..." : "Agree and Create Account"}
              </Button>

              {/* Already have account Link */}
              <div className="text-center">
                <p className="text-sm text-gray-700">
                  Already have an account?{" "}
                  <button
                    onClick={() => {
                      setShowCreatePassword(false);
                      setShowSignupForm(false);
                      setShowEmailForm(true);
                    }}
                    className="text-[#00A862] hover:underline cursor-pointer font-medium"
                  >
                    Log in
                  </button>
                </p>
              </div>
            </>
          ) : showSignupForm ? (
            /* Signup Form */
            <>
              {/* Header with Back Button, Title, and Close */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={() => {
                    setShowSignupForm(false);
                    setShowEmailForm(true);
                  }}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                  aria-label="Go back"
                >
                  <ChevronLeft className="h-5 w-5 text-gray-600" />
                </button>
                <h2 className="text-xl font-bold text-gray-900 flex-1 text-center">
                  Create account with Email
                </h2>
                <div className="w-6"></div> {/* Spacer for centering */}
              </div>

              {/* Email Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Enter your email address
                </label>
                <Input
                  type="email"
                  placeholder="Email address"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A862] focus:border-[#00A862]"
                />
              </div>

              {/* Name Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Enter your Name
                </label>
                <Input
                  type="text"
                  placeholder="Full name"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A862] focus:border-[#00A862]"
                />
              </div>

              {/* Next Button */}
              <Button
                className={cn(
                  "w-full h-12 cursor-pointer mb-6",
                  signupName.trim() && signupEmail.trim() && signupEmail.includes("@")
                    ? "bg-[#00A862] text-white hover:bg-[#008a52]"
                    : "bg-gray-200 text-gray-900 hover:bg-gray-300"
                )}
                onClick={() => {
                  if (signupName.trim() && signupEmail.trim() && signupEmail.includes("@")) {
                    setShowCreatePassword(true);
                    setShowSignupForm(false);
                  }
                }}
                disabled={!signupName.trim() || !signupEmail.trim() || !signupEmail.includes("@")}
              >
                Next
              </Button>

              {/* Already have account Link */}
              <div className="text-center">
                <p className="text-sm text-gray-700">
                  Already have an account?{" "}
                  <button
                    onClick={() => {
                      setShowSignupForm(false);
                      setShowEmailForm(true);
                    }}
                    className="text-[#00A862] hover:underline cursor-pointer font-medium"
                  >
                    Log in
                  </button>
                </p>
              </div>
            </>
          ) : showForgotPassword ? (
            /* Forgot Password Form */
            <>
              {/* Header with Back Button, Title, and Close */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={() => setShowForgotPassword(false)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                  aria-label="Go back"
                >
                  <ChevronLeft className="h-5 w-5 text-gray-600" />
                </button>
                <h2 className="text-xl font-bold text-gray-900 flex-1 text-center">
                  Forgot password
                </h2>
                <div className="w-6"></div> {/* Spacer for centering */}
              </div>

              {/* Instructional Text */}
              <p className="text-sm text-gray-700 mb-6 text-center">
                We'll send a reset link to this email address if it matches an existing account
              </p>

              {/* Success Message */}
              {forgotPasswordSuccess && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-600 text-center">
                    Password reset link has been sent to your email. Please check your inbox.
                  </p>
                </div>
              )}

              {/* Error Message */}
              {forgotPasswordError && !forgotPasswordSuccess && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{forgotPasswordError}</p>
                </div>
              )}

              {/* Email Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Enter your email address
                </label>
                <Input
                  type="email"
                  placeholder="Email address"
                  value={forgotPasswordEmail}
                  onChange={(e) => {
                    setForgotPasswordEmail(e.target.value);
                    setForgotPasswordError(null);
                    setForgotPasswordSuccess(false);
                  }}
                  disabled={forgotPasswordLoading || forgotPasswordSuccess}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A862] focus:border-[#00A862] disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>

              {/* Next Button */}
              <Button
                className={cn(
                  "w-full h-12 cursor-pointer",
                  forgotPasswordEmail.trim() && forgotPasswordEmail.includes("@") && !forgotPasswordLoading && !forgotPasswordSuccess
                    ? "bg-[#00A862] text-white hover:bg-[#008a52]"
                    : "bg-gray-200 text-gray-900 hover:bg-gray-300"
                )}
                onClick={async () => {
                  if (forgotPasswordEmail.trim() && forgotPasswordEmail.includes("@")) {
                    setForgotPasswordLoading(true);
                    setForgotPasswordError(null);
                    setForgotPasswordSuccess(false);

                    try {
                      await authAPI.forgotPassword(forgotPasswordEmail);
                      setForgotPasswordSuccess(true);
                    } catch (err: any) {
                      console.error("Forgot password error:", err);
                      setForgotPasswordError(
                        err.response?.data?.message || err.message || "Failed to send reset link. Please try again."
                      );
                      setForgotPasswordSuccess(false);
                    } finally {
                      setForgotPasswordLoading(false);
                    }
                  }
                }}
                disabled={
                  !forgotPasswordEmail.trim() ||
                  !forgotPasswordEmail.includes("@") ||
                  forgotPasswordLoading ||
                  forgotPasswordSuccess
                }
              >
                {forgotPasswordLoading ? "Sending..." : forgotPasswordSuccess ? "Email Sent!" : "Next"}
              </Button>
            </>
          ) : showEmailForm ? (
            /* Email Login Form */
            <>
              {/* Header with Back Button, Title, and Close */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={onClose}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                  aria-label="Go back"
                >
                  <ChevronLeft className="h-5 w-5 text-gray-600" />
                </button>
                <h2 className="text-xl font-bold text-gray-900 flex-1 text-center">
                  Log in with Email
                </h2>
                <div className="w-6"></div> {/* Spacer for centering */}
              </div>

              {/* Success Message - Show when email is pre-filled after OTP verification */}
              {email && email === signupEmail && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-600 text-center">Email verified successfully! Please log in to continue.</p>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              {/* Email Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Email address
                </label>
                <Input
                  type="email"
                  placeholder="Enter email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A862] focus:border-[#00A862]"
                />
              </div>

              {/* Password Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A862] focus:border-[#00A862]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Forgot Password Link */}
              <div className="mb-6">
                <button
                  className="text-sm text-[#00A862] hover:underline cursor-pointer"
                  onClick={() => {
                    setShowForgotPassword(true);
                  }}
                >
                  Forgot your password?
                </button>
              </div>

              {/* Log in Button */}
              <Button
                className={cn(
                  "w-full h-12 mb-6 cursor-pointer",
                  email.trim() && password.trim() && !isLoading
                    ? "bg-[#00A862] text-white hover:bg-[#008a52]"
                    : "bg-gray-200 text-gray-900 hover:bg-gray-300"
                )}
                onClick={async () => {
                  // Prevent duplicate API calls
                  if (email.trim() && password.trim() && !isLoading && !isLoginInProgressRef.current) {
                    isLoginInProgressRef.current = true;
                    
                    try {
                      await dispatch(login({ email, password })).unwrap();
                      // On successful login, close modal
                      isLoginInProgressRef.current = false;
                      onClose();
                    } catch (error: any) {
                      isLoginInProgressRef.current = false;
                      
                      // Check if error message is about email verification
                      const errorMessage = error?.message || error?.toString() || error || '';
                      const errorString = typeof errorMessage === 'string' ? errorMessage : String(errorMessage);
                      
                      // Check for the specific error message
                      if (errorString.includes('Please verify your email before logging in') && onOTPRequired) {
                        // Close login modal and open OTP verification modal
                        onOTPRequired(email, password);
                      } else {
                        // Error is handled by Redux and displayed in the error message
                        console.error('Login error:', error);
                      }
                    }
                  }
                }}
                disabled={!email.trim() || !password.trim() || isLoading || isLoginInProgressRef.current}
              >
                {isLoading ? "Logging in..." : "Log in"}
              </Button>

              {/* OR Separator */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">OR</span>
                </div>
              </div>

              {/* Password-free login section */}
              <div className="mb-4">
                <p className="text-sm text-gray-700 text-center mb-3">
                  Try a password-free login
                </p>
                <Button
                  variant="outline"
                  className="w-full justify-center h-12 text-base border-[#00A862] text-[#00A862] hover:bg-[#00A862]/5 cursor-pointer"
                  onClick={() => {
                    // Handle one-time link login
                    console.log("Login with one-time link");
                  }}
                >
                  <svg
                    className="w-5 h-5 mr-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                    />
                  </svg>
                  Log in with a one-time link
                </Button>
              </div>

              {/* Create Account Link */}
              <div className="text-center">
                <p className="text-sm text-[#00A862]">
                  New to Bayut?{" "}
                  <button
                    onClick={() => {
                      setShowSignupForm(true);
                      setShowEmailForm(false);
                    }}
                    className="text-[#00A862] hover:underline cursor-pointer font-medium"
                  >
                    Create an account
                  </button>
                </p>
              </div>

            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

