import type {Metadata} from "next";
import "./globals.css";
import {Providers} from "./providers";
import {TopNav} from "@/components/TopNav/TopNav";

export const metadata: Metadata = {
    title: "Player Shell",
    description: "Multi-tenant shell app — white-label frontend architecture demo",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
        <body suppressHydrationWarning>
        <Providers>
            <TopNav/>
            <main className="page">{children}</main>
        </Providers>
        </body>
        </html>
    );
}
