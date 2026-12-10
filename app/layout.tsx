import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
 title: "Drax 404 — Digital Artist · Producer · Visionary",
 description: "Escaping the ordinary through sound and frequency. Discover Drax 404 music, visuals and live experiences.",
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en"><body>{children}</body></html>;
}
