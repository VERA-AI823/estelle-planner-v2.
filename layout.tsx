import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ESTELLE — Your life, beautifully organised",
  description: "A refined personal planner for everyday life.",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "ESTELLE" },
};

export const viewport: Viewport = {
  themeColor: "#171812",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}