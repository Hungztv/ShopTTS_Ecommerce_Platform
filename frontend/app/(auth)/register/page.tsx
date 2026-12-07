"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowRight,
  ArrowLeft,
  Check,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { signUp, signInWithOAuth } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<string | null>(null);

  const handleOAuthLogin = async (provider: string) => {
    try {
      setError("");
      setOauthLoading(provider);
      await signInWithOAuth(provider);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : `Đăng ký với ${provider} thất bại`;
      setError(message);
      setOauthLoading(null);
    }
  };

  const getPasswordStrength = (pwd: string) => {
    let strength = 0;
    if (pwd.length >= 6) strength++;
    if (pwd.length >= 8) strength++;
    if (/[A-Z]/.test(pwd)) strength++;
    if (/[0-9]/.test(pwd)) strength++;
    if (/[^A-Za-z0-9]/.test(pwd)) strength++;
    return strength;
  };

  const passwordStrength = getPasswordStrength(password);
  const strengthColors = [
    "bg-red-500",
    "bg-orange-500",
    "bg-amber-500",
    "bg-emerald-500",
    "bg-emerald-600",
  ];
  const strengthLabels = ["Rất yếu", "Yếu", "Trung bình", "Mạnh", "Rất mạnh"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp");
      return;
    }
    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }

    setIsSubmitting(true);
    const result = await signUp(email, password, fullName);
    if (result.success) {
      router.push("/");
    } else {
      setError(result.message || "Đăng ký thất bại");
    }
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-secondary)]">
      {/* Left Form Column */}
      <div className="w-full lg:w-[50%] flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-[420px]">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[#868C98] hover:text-[#0E1116] dark:hover:text-white mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            QUAY LẠI ĐĂNG NHẬP
          </Link>

          <div className="mb-7">
            <h2 className="font-display text-3xl font-extrabold text-[#0E1116] dark:text-white tracking-tight">
              Tạo tài khoản
            </h2>
            <p className="text-sm text-[#525866] dark:text-[#9CA3AF] mt-1">
              Đăng ký miễn phí để bắt đầu mua sắm hoặc mở gian hàng
            </p>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-3.5 rounded-xl mb-5 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#868C98] mb-1.5">
                Họ và tên
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#868C98]" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-[var(--border-color)] rounded-xl bg-[var(--bg-primary)] text-[#0E1116] dark:text-white text-sm focus:border-[#0E1116] dark:focus:border-white outline-none"
                  placeholder="Nguyễn Văn A"
                  autoComplete="name"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#868C98] mb-1.5">
                Email <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#868C98]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-[var(--border-color)] rounded-xl bg-[var(--bg-primary)] text-[#0E1116] dark:text-white text-sm focus:border-[#0E1116] dark:focus:border-white outline-none"
                  placeholder="name@example.com"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#868C98] mb-1.5">
                Mật khẩu <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#868C98]" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 border border-[var(--border-color)] rounded-xl bg-[var(--bg-primary)] text-[#0E1116] dark:text-white text-sm focus:border-[#0E1116] dark:focus:border-white outline-none"
                  placeholder="Ít nhất 6 ký tự"
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#868C98] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {password && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full ${
                          i < passwordStrength
                            ? strengthColors[passwordStrength - 1]
                            : "bg-slate-200 dark:bg-slate-800"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="font-mono text-[10px] text-[#868C98]">
                    Độ mạnh: {strengthLabels[passwordStrength - 1] || "Quá yếu"}
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#868C98] mb-1.5">
                Xác nhận mật khẩu <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#868C98]" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 border border-[var(--border-color)] rounded-xl bg-[var(--bg-primary)] text-[#0E1116] dark:text-white text-sm focus:border-[#0E1116] dark:focus:border-white outline-none"
                  placeholder="Nhập lại mật khẩu"
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#868C98] cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {confirmPassword && confirmPassword === password && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                  <Check className="w-3.5 h-3.5" /> Mật khẩu khớp
                </p>
              )}
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                required
                className="mt-1 rounded border-slate-300"
              />
              <span className="text-xs text-[#525866] dark:text-[#9CA3AF] leading-relaxed">
                Tôi đồng ý với Điều khoản dịch vụ và Chính sách bảo mật của ShopTTS.
              </span>
            </label>

            <button
              type="submit"
              disabled={isSubmitting || !agreeTerms}
              className="btn-primary w-full py-3 text-sm disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Tạo tài khoản
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--border-color)]" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 bg-[var(--bg-secondary)] font-mono text-[10px] text-[#868C98] uppercase tracking-wider">
                hoặc
              </span>
            </div>
          </div>

          <button
            onClick={() => handleOAuthLogin("google")}
            disabled={!!oauthLoading}
            className="btn-secondary w-full py-2.5 text-sm"
          >
            {oauthLoading === "google" ? (
              <div className="w-4 h-4 border-2 border-slate-300 border-t-[#0E1116] rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            )}
            Đăng ký với Google
          </button>

          <p className="mt-6 text-center text-sm text-[#525866] dark:text-[#9CA3AF]">
            Đã có tài khoản?{" "}
            <Link
              href="/login"
              className="font-bold text-[#0E1116] dark:text-white hover:text-blue-700 dark:hover:text-blue-400"
            >
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>

      {/* Right Architectural Dark Column */}
      <div className="hidden lg:flex lg:w-[50%] relative overflow-hidden bg-[#0B0D10] text-white border-l border-white/10">
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="relative z-10 flex flex-col justify-between w-full p-12 xl:p-16">
          <div className="flex justify-end">
            <Link href="/" className="font-display text-xl font-extrabold tracking-tight">
              SHOPTTS
            </Link>
          </div>

          <div className="max-w-md space-y-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
              THÀNH VIÊN MỚI
            </p>
            <h1 className="font-display text-4xl xl:text-5xl font-extrabold leading-[1.08] tracking-[-0.03em]">
              Mua sắm gọn gàng, minh bạch từ đầu.
            </h1>
            <ul className="space-y-2.5 pt-2 text-sm text-slate-300 font-mono">
              <li>01 · Voucher 50.000đ cho đơn đầu tiên</li>
              <li>02 · So sánh trực tiếp tối đa 5 sản phẩm</li>
              <li>03 · Mở gian hàng bán hàng hoàn toàn miễn phí</li>
            </ul>
          </div>

          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            SHOPTTS · VIETNAM
          </div>
        </div>
      </div>
    </div>
  );
}
