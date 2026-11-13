import type { Metadata } from "next";
import "./globals.css";
import "./light-theme.css";
import {PwaProvider} from "../lib/pwa";

export const metadata: Metadata = {title: "Cinéctra — Descubra. Avalie. Conecte-se.", description: "Seu espaço para descobrir histórias, avaliar filmes e conectar-se com quem compartilha sua paixão por cultura."};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://image.tmdb.org"/>
        <script dangerouslySetInnerHTML={{__html:"window.__cinectraStartupSession=fetch('/api/me',{cache:'no-store',credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error('Não foi possível verificar sua conta.');return r.json()});window.__cinectraStartupSession.catch(function(){});"}}/>

        <link rel="manifest" href="/manifest.webmanifest" crossOrigin="use-credentials"/>
        <meta name="theme-color" content="#122939"/>
        <meta name="apple-mobile-web-app-capable" content="yes"/>
        <meta name="mobile-web-app-capable" content="yes"/>
        <meta name="apple-mobile-web-app-title" content="Cinéctra"/>
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/cinectra-v2-favicon-32.png"/>
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/cinectra-v2-favicon-16.png"/>
        <link rel="apple-touch-icon" href="/icons/cinectra-v2-apple-touch.png"/>
      </head>
      <body className="antialiased"><PwaProvider>{children}</PwaProvider></body>
    </html>
  );
}
