"use client";

import { useEffect, useRef, useState } from "react";
import { X, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { resendOTP, verifyOTP, clearError, login } from "@/store/slices/authSlice";

interface OTPVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  password: string; // Password for auto-login after verification
}

export default function OTPVerificationModal({
  isOpen,
  onClose,
  email,
  password,
}: OTPVerificationModalProps) {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const modalRef = useRef<HTMLDivElement>(null);
  const [confirmationCode, setConfirmationCode] = useState(["", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(60);
  const [isVerifyingOTP, setIsVerifyingOTP] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  // Reset when modal opens
  useEffect(() => {
    if (isOpen) {
      setConfirmationCode(["", "", "", ""]);
      setResendTimer(60);
      setIsVerifyingOTP(false);
      setShowSuccessMessage(false);
      dispatch(clearError());
    }
  }, [isOpen, dispatch]);

  // Resend timer countdown
  useEffect(() => {
    if (isOpen && resendTimer > 0) {
      const interval = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [isOpen, resendTimer]);

  // Close modal on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  // Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(e.target as Node) &&
        isOpen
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

  // Auto-verify OTP when all 4 digits are entered
  useEffect(() => {
    const otpCode = confirmationCode.join("");
    if (
      otpCode.length === 4 &&
      isOpen &&
      email &&
      !isLoading &&
      !isVerifyingOTP
    ) {
      setIsVerifyingOTP(true);
      const verifyEmailOTP = async () => {
        try {
          const result = await dispatch(
            verifyOTP({ email, otp: otpCode })
          ).unwrap();
          // On successful verification, automatically log in
          if (result.user && result.user.emailVerified) {
            setShowSuccessMessage(true);
            // Auto-login after verification
            setTimeout(async () => {
              try {
                if (password) {
                  await dispatch(login({ email, password })).unwrap();
                  // On successful login, close modal
                  onClose();
                }
              } catch (loginError) {
                console.error("Auto-login error after verification:", loginError);
                // If auto-login fails, close modal anyway (user can login manually)
                onClose();
              }
            }, 1500);
          }
        } catch (error) {
          console.error("OTP verification error:", error);
          // Clear the OTP code on error
          setConfirmationCode(["", "", "", ""]);
          setIsVerifyingOTP(false);
          // Focus back to first input
          setTimeout(() => {
            const firstInput = document.getElementById("otp-input-0");
            firstInput?.focus();
          }, 100);
        }
      };
      verifyEmailOTP();
    }
  }, [
    confirmationCode,
    isOpen,
    email,
    password,
    dispatch,
    isLoading,
    isVerifyingOTP,
    onClose,
  ]);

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
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="w-6"></div> {/* Spacer for centering */}
            <h2 className="text-xl font-bold text-gray-900 flex-1 text-center">
              Verify your email
            </h2>
            <div className="w-6"></div> {/* Spacer for centering */}
          </div>

          {/* Instructions */}
          <p className="text-sm text-gray-700 mb-6 text-center">
            Enter the 4-digit code sent to {email || "your email"}
          </p>

          {/* Success Message */}
          {showSuccessMessage && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-600 text-center">
                Email verified successfully! Logging you in...
              </p>
            </div>
          )}

          {/* Loading Message */}
          {!showSuccessMessage && isLoading && confirmationCode.join("").length === 4 && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-600 text-center">
                Verifying code...
              </p>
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
                disabled={isLoading || isVerifyingOTP}
                onChange={(e) => {
                  if (isLoading || isVerifyingOTP) return;
                  const value = e.target.value.replace(/[^0-9]/g, "");
                  if (value.length <= 1) {
                    const newCode = [...confirmationCode];
                    newCode[index] = value;
                    setConfirmationCode(newCode);

                    // Auto-focus next input
                    if (value && index < 3) {
                      const nextInput = document.getElementById(
                        `otp-input-${index + 1}`
                      );
                      nextInput?.focus();
                    }
                  }
                }}
                onKeyDown={(e) => {
                  if (isLoading || isVerifyingOTP) return;
                  if (
                    e.key === "Backspace" &&
                    !confirmationCode[index] &&
                    index > 0
                  ) {
                    const prevInput = document.getElementById(
                      `otp-input-${index - 1}`
                    );
                    prevInput?.focus();
                  }
                }}
                id={`otp-input-${index}`}
                className={cn(
                  "w-14 h-14 text-center text-2xl font-semibold border-2 rounded-lg focus:outline-none focus:ring-2 transition-colors",
                  isLoading || isVerifyingOTP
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
                    await dispatch(resendOTP(email)).unwrap();
                    setResendTimer(60);
                  } catch (error) {
                    console.error("Resend OTP error:", error);
                  }
                }
              }}
              disabled={resendTimer > 0 || isLoading || isVerifyingOTP}
              className={cn(
                "text-sm font-semibold transition-colors",
                resendTimer > 0 || isLoading || isVerifyingOTP
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-gray-900 hover:text-[#00A862] cursor-pointer"
              )}
            >
              Resend Code by Email
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

