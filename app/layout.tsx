import type { Metadata, Viewport } from "next";
import { Header } from "@/components/header";
import { MobileNav } from "@/components/mobile-nav";
import { RouteLoader } from "@/components/route-loader";
import { ThemeSync } from "@/components/theme-picker";
import { currentUser } from "@/lib/auth";
import { DEFAULT_THEME, THEMES, isThemeId, themeBootScript, themeCss } from "@/lib/themes";
import "./globals.css";

export const metadata: Metadata = {
  title: "Groove up — learn dance from real teachers",
  description: "Dance teachers sell lessons. Students learn on their phone.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // A signed-in user's saved theme wins; otherwise the boot script picks this device's choice.
  const user = await currentUser();
  const saved = isThemeId(user?.theme) ? user.theme : null;
  const theme = saved ?? DEFAULT_THEME;

  return (
    <html lang="en" data-theme={theme} data-theme-source={saved ? "user" : undefined} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content={THEMES[theme].tokens.background} />
        <style dangerouslySetInnerHTML={{ __html: themeCss() }} />
        <script dangerouslySetInnerHTML={{ __html: themeBootScript() }} />
      </head>
      <body className="min-h-dvh antialiased">
        <Header />
        <main className="mx-auto max-w-5xl px-4 pb-24 pt-4 md:pb-10">{children}</main>
        <MobileNav />
        <RouteLoader />
        <ThemeSync saved={saved} />
      </body>
    </html>
  );
}
