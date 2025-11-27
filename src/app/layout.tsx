// app/layout.tsx
import type { Metadata } from "next";
import { Inter, Fira_Mono } from "next/font/google";
import "./globals.css";
import ReduxProvider from "@/components/providers/ReduxProvider";

// Setup Google Fonts with CSS variables
const geistSans = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: "400", // specify weight for Inter
});

const geistMono = Fira_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: "400", // must specify one of: 400, 500, 700
});

export const metadata: Metadata = {
  title: "Next.js 14 + Tailwind v4 App",
  description: "Starter template with TypeScript, Tailwind v4, and Google Fonts",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-background text-foreground font-sans antialiased`}
      >
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  );
}
