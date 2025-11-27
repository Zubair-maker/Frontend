"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Menu, X, LogOut, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getUserInitials } from "@/lib/utils/user";
import BayutLogo from "./BayutLogo";
import LoginModal from "./LoginModal";
import OTPVerificationModal from "./OTPVerificationModal";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";

const navigationLinks = [
  { href: "/agents", label: "Find my Agent" },
  { href: "/sell", label: "Sell My Property", badge: "NEW" },
  { href: "/truestimate", label: "TruEstimate™" },
  { href: "/transactions", label: "Dubai Transactions" },
  { href: "/projects", label: "New Projects" },
  { href: "/mybayut", label: "mybayut", isBrand: true },
];

export default function Header() {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isOTPModalOpen, setIsOTPModalOpen] = useState(false);
  const [otpModalEmail, setOtpModalEmail] = useState("");
  const [otpModalPassword, setOtpModalPassword] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    if (userMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [userMenuOpen]);

  const handleLogout = async () => {
    await dispatch(logout());
    setUserMenuOpen(false);
  };

  const userInitials = user ? getUserInitials(user.name) : "";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 sm:h-18 items-center justify-between gap-3 sm:gap-4 lg:gap-6">
          {/* Logo */}
          <Link href="/" className="flex items-center flex-shrink-0">
            <BayutLogo />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-4 xl:space-x-6">
            {navigationLinks.map((link) => (
              <div key={link.href} className="flex items-center gap-1.5">
                <Link
                  href={link.href}
                  className={cn(
                    "text-sm font-medium transition-colors whitespace-nowrap",
                    link.isBrand
                      ? "text-gray-700"
                      : "text-gray-700 hover:text-[#00A862]"
                  )}
                >
                  {link.isBrand ? (
                    <>
                      <span className="text-[#00A862]/70">my</span>
                      <span className="text-[#00A862]">bayut</span>
                    </>
                  ) : (
                    link.label
                  )}
                </Link>
                {link.badge && (
                  <span className="bg-red-500 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full uppercase">
                    {link.badge}
                  </span>
                )}
              </div>
            ))}
          </nav>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
            {/* Dropdown Icon (for transactions) */}
            <button className="hidden lg:flex items-center text-gray-700 hover:text-[#00A862] transition-colors">
              {/* <ChevronDown className="h-4 w-4" /> */}
            </button>

            {/* Menu Icon */}
            <Button
              variant="ghost"
              size="sm"
              className="h-9 sm:h-10 w-9 sm:w-10 p-0 bg-white border border-gray-300 hover:bg-gray-200 rounded-md flex items-center justify-center"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5 text-gray-700" />
              ) : (
                <Menu className="h-5 w-5 text-gray-700" />
              )}
            </Button>

            {/* User Menu or Login Button */}
            {isAuthenticated && user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-[#00A862] flex items-center justify-center text-white font-semibold text-sm">
                    {userInitials}
                  </div>
                  <ChevronDown className={cn(
                    "h-4 w-4 text-gray-600 transition-transform",
                    userMenuOpen && "rotate-180"
                  )} />
                </button>

                {/* User Dropdown Menu */}
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-200">
                      <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{user.email}</p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="bg-white border-gray-300 text-black hover:bg-gray-50 text-sm font-medium font-bold px-4 sm:px-6 h-9 sm:h-10 rounded-lg whitespace-nowrap"
                onClick={() => setIsLoginModalOpen(true)}
              >
                Sign up or Log in
              </Button>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 py-4 animate-in slide-in-from-top">
            <nav className="flex flex-col space-y-1">
              {navigationLinks.map((link) => (
                <div key={link.href} className="flex items-center justify-between">
                  <Link
                    href={link.href}
                    className="px-3 py-2.5 text-sm font-medium text-gray-700 hover:text-[#00A862] hover:bg-gray-50 rounded-md transition-colors flex-1"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.isBrand ? (
                      <>
                        <span className="text-[#00A862]/70">my</span>
                        <span className="text-[#00A862]">bayut</span>
                      </>
                    ) : (
                      link.label
                    )}
                  </Link>
                  {link.badge && (
                    <span className="bg-red-500 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full uppercase mr-3">
                      {link.badge}
                    </span>
                  )}
                </div>
              ))}
            </nav>
            <div className="mt-4 pt-4 border-t border-gray-200">
              {isAuthenticated && user ? (
                <div className="space-y-2">
                  <div className="px-3 py-2 bg-gray-50 rounded-lg">
                    <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{user.email}</p>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full justify-center text-sm text-gray-700 border-gray-300 hover:bg-gray-50"
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Log out
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  className="w-full justify-center text-sm text-gray-700 border-gray-300 hover:bg-gray-50"
                  onClick={() => {
                    setIsLoginModalOpen(true);
                    setMobileMenuOpen(false);
                  }}
                >
                  Sign up or Log in
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onOTPRequired={(email, password) => {
          setOtpModalEmail(email);
          setOtpModalPassword(password);
          setIsLoginModalOpen(false);
          setIsOTPModalOpen(true);
        }}
      />

      {/* OTP Verification Modal */}
      <OTPVerificationModal
        isOpen={isOTPModalOpen}
        onClose={() => {
          setIsOTPModalOpen(false);
          setOtpModalEmail("");
          setOtpModalPassword("");
        }}
        email={otpModalEmail}
        password={otpModalPassword}
      />
    </header>
  );
}

