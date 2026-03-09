import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Geist, Geist_Mono } from "next/font/google";
import UserSync from "../components/UserSync";
import "./globals.css";
import TanStackProvider from "../components/providers/TanStackProvider";
import { Toaster } from "../components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DentalMine - AI-Powered Dental Assistant",
  description:
    "Get instant dental advice through voice calls with our AI assistant. Avaiable 24/7.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <TanStackProvider>
<<<<<<< HEAD
      <ClerkProvider
        appearance={{
          variables: {
            colorPrimary: "#2563eb",
            colorBackground: "#ffffff",
            colorText: "#111827",
            colorTextSecondary: "#64748b",
            colorInputBackground: "#ffffff",
          },
        }}
      >
        <html lang="en" className="dark" suppressHydrationWarning>
          <body
            className={`${geistSans.variable} ${geistMono.variable} antialiased`}
          >
            <UserSync />
            {children}
          </body>
        </html>
      </ClerkProvider>
=======
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#e78a53",
          colorBackground: "#f3f4f6",
          colorText: "#111827",
          colorTextSecondary: "#6b7280",
          colorInputBackground: "#f3f4f6",
        },
      }}
    >
      <html lang="en" className="dark" suppressHydrationWarning>
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
          <UserSync />
          {children}
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
>>>>>>> 3510605e54532861a01d121c1c1e5e22607efb62
    </TanStackProvider>
  );
}
