import type { Metadata, Viewport } from "next";
import { Fredoka, Geist, Geist_Mono } from "next/font/google";

import { CartButtonContainer } from "@/features/cart";
import { getMenu } from "@/features/menu/server";
import { SiteFooter, SiteHeader } from "@/shared/ui/organisms";

import { AppProviders } from "./_providers/AppProviders";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fredoka = Fredoka({
  variable: "--font-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dulce Antojo",
  description: "Tienda de postres Dulce Antojo",
};

export const viewport: Viewport = {
  themeColor: "#faf3e7",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // The cart lives in the header, so the menu is provided from the root.
  const menu = await getMenu();

  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${fredoka.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <AppProviders menu={menu}>
          <a
            href="#contenido"
            className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-2 focus-visible:left-2 focus-visible:z-50 focus-visible:rounded-lg focus-visible:bg-primary focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:text-primary-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Saltar al contenido
          </a>
          <SiteHeader actions={<CartButtonContainer />} />
          <main
            id="contenido"
            className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8"
          >
            {children}
          </main>
          <SiteFooter />
        </AppProviders>
      </body>
    </html>
  );
}
