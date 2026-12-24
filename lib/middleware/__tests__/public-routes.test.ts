import { describe, expect, it, vi } from "vitest";
import { createRouteMatcher } from "@clerk/nextjs/server";
import { NextRequest } from "next/server";
import { PUBLIC_ROUTES } from "../public-routes";

vi.mock("@/lib/db", () => {
    const rows = { innerJoin: () => rows, where: async () => [] };
    return { db: { select: () => ({ from: () => rows }) } };
});

const isPublic = createRouteMatcher(PUBLIC_ROUTES);
const open = (path: string) => isPublic(new NextRequest(new URL(path, "https://trytrackr.com")));

describe("public routes", () => {
    it("lets a signed-out visitor open every page in the sitemap", async () => {
        const { default: sitemap } = await import("@/app/sitemap");
        const paths = (await sitemap()).map((e) => new URL(e.url).pathname);
        expect(paths.length).toBeGreaterThan(100);
        expect(paths.filter((p) => !open(p))).toEqual([]);
    });

    it.each(["/dashboard", "/settings/billing", "/tools/abc", "/workspace", "/architect/dashboard", "/glossaryx", "/api/tools", "/api/glossary"])(
        "keeps %s behind sign-in",
        (path) => expect(open(path)).toBe(false),
    );
});
