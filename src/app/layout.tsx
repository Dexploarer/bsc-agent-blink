import type { Metadata } from "next";
import { Navbar } from "@/app/components/navbar";
import AppWalletProvider from "@/app/components/AppWalletProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "BSC Agent Blink",
  description:
    "AI agents that send interactive Blinks for on-chain actions on BNB Smart Chain.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppWalletProvider>
          <Navbar />
          {children}
        </AppWalletProvider>
      </body>
    </html>
  );
}
