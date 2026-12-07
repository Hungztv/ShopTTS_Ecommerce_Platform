import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  Be_Vietnam_Pro,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { CompareProvider } from "@/contexts/CompareContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { StorefrontUIProvider } from "@/contexts/StorefrontUIContext";
import { ThemeProvider } from "@/components/theme-provider";
import CompareBar from "@/components/ui/CompareBar";
import CartDrawer from "@/components/ui/CartDrawer";
import QuickViewModal from "@/components/ui/QuickViewModal";
import CommandSearchModal from "@/components/ui/CommandSearchModal";
import BackToTop from "@/components/ui/BackToTop";
import { Toaster } from "sonner";
import ChatBotWidget from "@/components/ChatBotWidget";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
});

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "ShopTTS — Sàn thương mại điện tử công nghệ & đời sống chính hãng",
  description:
    "Mua sắm trực tuyến thông minh với AI tư vấn, so sánh giá tức thì, Flash Sale mỗi ngày và hàng ngàn gian hàng chính hãng trên ShopTTS.",
  keywords: [
    "thương mại điện tử",
    "mua sắm online",
    "ShopTTS",
    "điện thoại",
    "laptop",
    "flash sale",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${plusJakarta.variable} ${beVietnam.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <ThemeProvider defaultTheme="light" storageKey="shop-tts-theme">
          <AuthProvider>
            <NotificationProvider>
              <CartProvider>
                <WishlistProvider>
                  <CompareProvider>
                    <StorefrontUIProvider>
                      {children}
                      <CartDrawer />
                      <QuickViewModal />
                      <CommandSearchModal />
                      <CompareBar />
                      <BackToTop />
                      <Toaster
                        position="top-right"
                        richColors
                        closeButton
                        toastOptions={{
                          duration: 3000,
                        }}
                      />
                    </StorefrontUIProvider>
                  </CompareProvider>
                </WishlistProvider>
              </CartProvider>
            </NotificationProvider>
            <ChatBotWidget />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
