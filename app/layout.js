import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: {
    default: "RentGear — Equipment Rental Platform",
    template: "%s | RentGear",
  },
  description:
    "Rent construction, photography, agriculture, and event equipment from verified owners. Flexible rental periods, secure payments, and one simple dashboard.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="rentgear" className={inter.variable}>
      <body className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{ duration: 4000 }}
        />
      </body>
    </html>
  );
}
