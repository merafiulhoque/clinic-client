import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css"; // Assuming you have standard Tailwind globals

import { QueryProvider } from "@/shared/state-management/providers/query-provider";
import { ThemeProvider } from "@/shared/state-management/providers/theme-provider";
import { Toaster } from "@/components/ui/Toaster";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Clinic Management System",
    template: "%s | Clinic Management System",
  },
  description:
    "Find doctors, book appointments, and manage clinic operations efficiently.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script id="theme-initialization" strategy="beforeInteractive">
          {`
            try {
              const stored = localStorage.getItem("clinic-theme-storage");
              const theme = stored
                ? JSON.parse(stored)?.state?.theme
                : "light";

              document.documentElement.setAttribute(
                "data-theme",
                theme === "dark" ? "dark" : "light"
              );
            } catch (e) {}
          `}
        </Script>
      </head>
      <body className={inter.className}>
        <ThemeProvider>
          <QueryProvider>
            {children}
          </QueryProvider>

          {/* Render toaster outside of QueryProvider at the root level */}
          <Toaster />
        </ThemeProvider>

        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}