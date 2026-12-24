import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/config/site";

export const metadata: Metadata = {
    title: "Sign In — Trackr",
    description: "Sign in to your Trackr workspace.",
    alternates: { canonical: `${SITE_URL}/sign-in` },
};

export default function Page() {
    return (
        <div className="flex items-center justify-center min-h-screen p-4">
            <SignIn fallbackRedirectUrl="/tools" />
        </div>
    );
}
