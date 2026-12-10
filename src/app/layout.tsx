import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Atendia | Atención y ventas por WhatsApp",
  description:
    "Conecta tu WhatsApp Business, centraliza conversaciones, gestiona plantillas y automatiza tu atención con la API oficial de Meta.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${inter.variable} antialiased selection:bg-emerald-500/30 selection:text-emerald-50`}
      >
        {children}
      </body>
    </html>
  );
}
