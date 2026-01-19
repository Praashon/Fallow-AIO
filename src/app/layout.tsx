import type { Metadata } from "next";
import "./globals.css";
import { BreathingBackground } from "@/components/layout/BreathingBackground";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Fallow | Digital Sanctuary",
  description: "A digital sanctuary for minimalist flow state.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <BreathingBackground>{children}</BreathingBackground>
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
