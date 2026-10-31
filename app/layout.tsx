import type { Metadata } from "next";
import "./globals.css";
import {PwaProvider} from "../lib/pwa";

export const metadata: Metadata = {title: "Cineclub — filmes ficam melhores juntos", description: "Descubra filmes, crie listas e combine a próxima sessão com os amigos."};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="manifest" href="/manifest.webmanifest" crossOrigin="use-credentials"/>
        <meta name="theme-color" content="#122939"/>
        <meta name="apple-mobile-web-app-capable" content="yes"/>
        <meta name="mobile-web-app-capable" content="yes"/>
        <meta name="apple-mobile-web-app-title" content="Cineclub"/>
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png"/>
      </head>
      <body className="antialiased"><PwaProvider>{children}</PwaProvider></body>
    </html>
  );
}
