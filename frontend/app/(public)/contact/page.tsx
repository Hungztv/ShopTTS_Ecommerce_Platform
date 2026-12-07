"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Send,
  Loader2,
  MapPin,
  Phone,
  Mail,
  Clock,
  CheckCircle,
  AlertCircle,
  MessageSquare,
} from "lucide-react";
import { contactService } from "@/lib/services/contact-service";

const contactSchema = z.object({
  name: z.string().min(1, "Vui lòng nhập họ tên"),
  email: z.string().min(1, "Vui lòng nhập email").email("Email không hợp lệ"),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^[0-9]{10,11}$/.test(val),
      "Số điện thoại không hợp lệ"
    ),
  subject: z.string().min(1, "Vui lòng nhập tiêu đề"),
  message: z.string().min(10, "Nội dung phải có ít nhất 10 ký tự"),
});

type ContactFormData = z.infer<typeof contactSchema>;

type ApiError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">(
    "idle"
  );
  const [errorMessage, setErrorMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    setSubmitStatus("idle");
    setErrorMessage("");

    try {
      const response = await contactService.create({
        name: data.name,
        email: data.email,
        phone: data.phone || undefined,
        subject: data.subject,
        message: data.message,
      });

      if (response.success) {
        setSubmitStatus("success");
        reset();
      } else {
        setSubmitStatus("error");
        setErrorMessage(response.message || "Có lỗi xảy ra. Vui lòng thử lại.");
      }
    } catch (error: unknown) {
      const apiError = error as ApiError;
      setSubmitStatus("error");
      setErrorMessage(
        apiError.response?.data?.message || "Có lỗi xảy ra. Vui lòng thử lại."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const shopInfo = {
    address:
      process.env.NEXT_PUBLIC_SHOP_ADDRESS ||
      "Phường Yên Nghĩa, Quận Hà Đông, Hà Nội",
    phone: process.env.NEXT_PUBLIC_SHOP_PHONE || "1900 1234 56",
    email: process.env.NEXT_PUBLIC_SHOP_EMAIL || "support@shoptts.vn",
    hours: [
      { day: "Thứ 2 - Thứ 6", time: "8:00 - 22:00" },
      { day: "Thứ 7 - Chủ nhật", time: "9:00 - 21:00" },
    ],
  };

  const inputClass = (hasError?: boolean) =>
    `w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm transition-all outline-none ${
      hasError
        ? "border-rose-400 focus:border-rose-500"
        : "border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
    }`;

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)]">
      {/* Header */}
      <section className="py-12 md:py-16 border-b border-slate-200/70 dark:border-slate-800/70 bg-white dark:bg-[#111520] atelier-grid-bg">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 text-xs font-bold mb-4">
            <MessageSquare className="w-3.5 h-3.5" />
            Trung tâm hỗ trợ ShopTTS
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-4">
            Chúng tôi luôn sẵn sàng{" "}
            <span className="gradient-text">lắng nghe bạn</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
            Cần tư vấn đơn hàng, hợp tác mở gian hàng hoặc hỗ trợ kỹ thuật? Gửi tin nhắn để đội ngũ ShopTTS phản hồi sớm nhất.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Form */}
            <div className="card p-6 sm:p-8">
              <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white mb-6">
                Gửi yêu cầu hỗ trợ
              </h2>

              {submitStatus === "success" && (
                <div className="mb-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-emerald-800 dark:text-emerald-300 text-sm">
                      Gửi thành công!
                    </p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                      Cảm ơn bạn đã liên hệ. Đội ngũ hỗ trợ sẽ phản hồi trong thời gian sớm nhất.
                    </p>
                  </div>
                </div>
              )}

              {submitStatus === "error" && (
                <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-rose-800 dark:text-rose-300 text-sm">
                      Không thể gửi yêu cầu
                    </p>
                    <p className="text-xs text-rose-600 dark:text-rose-400 mt-0.5">
                      {errorMessage}
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Họ và tên <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    {...register("name")}
                    className={inputClass(!!errors.name)}
                    placeholder="Nguyễn Văn A"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Email <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      {...register("email")}
                      className={inputClass(!!errors.email)}
                      placeholder="email@example.com"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Số điện thoại
                    </label>
                    <input
                      type="tel"
                      {...register("phone")}
                      className={inputClass(!!errors.phone)}
                      placeholder="0901234567"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-rose-500">{errors.phone.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Tiêu đề <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    {...register("subject")}
                    className={inputClass(!!errors.subject)}
                    placeholder="Hỏi về đơn hàng hoặc sản phẩm..."
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-rose-500">{errors.subject.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Nội dung <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    {...register("message")}
                    rows={5}
                    className={`${inputClass(!!errors.message)} resize-none`}
                    placeholder="Mô tả chi tiết câu hỏi của bạn..."
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-rose-500">{errors.message.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary w-full sm:w-auto text-sm disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Đang gửi...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Gửi tin nhắn
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Info + Map */}
            <div className="space-y-6">
              <div className="card p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                  Thông tin liên hệ
                </h2>

                {[
                  {
                    icon: MapPin,
                    title: "Địa chỉ văn phòng",
                    content: shopInfo.address,
                    color: "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400",
                  },
                  {
                    icon: Phone,
                    title: "Hotline hỗ trợ",
                    content: shopInfo.phone,
                    href: `tel:${shopInfo.phone.replace(/\s/g, "")}`,
                    color: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400",
                  },
                  {
                    icon: Mail,
                    title: "Email chăm sóc khách hàng",
                    content: shopInfo.email,
                    href: `mailto:${shopInfo.email}`,
                    color: "bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400",
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-4">
                    <div
                      className={`w-11 h-11 rounded-xl ${item.color} flex items-center justify-center shrink-0`}
                    >
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                        {item.title}
                      </h3>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          {item.content}
                        </a>
                      ) : (
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {item.content}
                        </p>
                      )}
                    </div>
                  </div>
                ))}

                <div className="flex items-start gap-4 pt-1">
                  <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-1.5">
                      Giờ làm việc
                    </h3>
                    <div className="space-y-1">
                      {shopInfo.hours.map((h) => (
                        <div key={h.day} className="flex justify-between text-sm">
                          <span className="text-slate-500 dark:text-slate-400">{h.day}</span>
                          <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                            {h.time}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="card overflow-hidden">
                <div className="aspect-video bg-slate-200 dark:bg-slate-800 relative">
                  <iframe
                    src={
                      process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED ||
                      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.4946681007426!2d106.69885661541788!3d10.771594192323946!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f4670702e31%3A0xa5777fb3853f58a6!2zQuG6v24gTmjDoCBSb25n!5e0!3m2!1svi!2s!4v1635000000000!5m2!1svi!2s"
                    }
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="absolute inset-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
