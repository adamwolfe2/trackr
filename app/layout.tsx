import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Newsreader, Geist_Mono } from "next/font/google";
import { AnalyticsProvider } from "@/components/analytics-provider";
import { PostHogProvider } from "@/components/posthog-provider";
import { Toaster } from "sonner";
import { SITE_URL } from "@/lib/config/site";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  // No title suffix here: pages write the brand into their own titles, so a template would repeat it.
  title: "Trackr — AI Tool Research for Ops Teams",
  description: "Submit any software tool. Get a scored research report in under 2 minutes. Your team's shared tool database, always up to date.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: "Trackr — Stop Researching Tools Manually",
    description: "Research agents evaluate any software tool in under 2 minutes. Scored reports. Shared team database. Always up to date.",
    // "./" resolves to the page being rendered, so pages that inherit this do not claim the home URL.
    url: "./",
    siteName: "Trackr",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1456,
        height: 816,
        alt: "Trackr — Your team's AI tool intelligence layer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Trackr — AI Tool Research for Ops Teams",
    description: "Stop researching tools manually. Let agents do it for you.",
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY!} dynamic>
      <html lang="en" suppressHydrationWarning>
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://clerk.com" crossOrigin="anonymous" />
          <link rel="dns-prefetch" href="https://logo.clearbit.com" />
          <link rel="dns-prefetch" href="https://cdn.brandfetch.io" />
          <link rel="manifest" href="/manifest.json" />
          <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
          <meta name="theme-color" content="#000000" />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="black" />
        </head>
        <body className={cn(newsreader.variable, geistMono.variable, "font-serif antialiased min-h-screen bg-background text-foreground selection:bg-black selection:text-white")}>
          <PostHogProvider>
            <AnalyticsProvider>
              {children}
              <Toaster
                position="bottom-right"
                toastOptions={{
                  duration: 4000,
                  classNames: {
                    toast: "font-mono text-sm border border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none",
                    success: "bg-white text-black border-black",
                    error: "bg-white text-red-600 border-red-600",
                    info: "bg-white text-black border-black",
                  },
                }}
              />
            </AnalyticsProvider>
          </PostHogProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
