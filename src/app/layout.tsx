import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SepsiSense AI — Predicting Sepsis Before It Turns Fatal",
  description: "AI-powered clinical decision-support prototype for ICU teams. Trend-based early deterioration intelligence using simulated patient data. Advisory only — not a diagnostic system.",
  keywords: ["sepsis", "ICU", "clinical decision support", "AI", "early warning", "deterioration"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#0a0e1a" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
