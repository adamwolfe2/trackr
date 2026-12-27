import fs from "fs";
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

describe("llms.txt", () => {
    it("is readable signed out, and opening it opened no app page, API route or other file", () => {
        const before = createRouteMatcher(PUBLIC_ROUTES.filter((route) => route !== "/llms.txt"));
        const routes = fs
            .readdirSync("app", { recursive: true, encoding: "utf-8" })
            .filter((file) => /(^|\/)(page\.tsx|route\.ts)$/.test(file))
            .map((file) => `/${file}`.replace(/\/(page\.tsx|route\.ts)$/, "").replace(/\/\([^)]+\)/g, "").replace(/\[+[^\]]+\]+/g, "x") || "/");
        const files = fs.readdirSync("public", { recursive: true, encoding: "utf-8" }).map((file) => `/${file}`);
        const lookalikes = ["/llms.xml", "/llmsxtxt", "/llms.txt/x", "/api/llms.txt", "/dashboard/llms.txt"];
        expect(routes.length).toBeGreaterThan(100);
        const opened = [...routes, ...files, ...lookalikes].filter(
            (path) => open(path) && !before(new NextRequest(new URL(path, "https://trytrackr.com"))),
        );
        expect(opened).toEqual(["/llms.txt"]);
    });

    it("only links to pages a signed-out visitor can open", () => {
        const links = fs.readFileSync("public/llms.txt", "utf-8").match(/https:\/\/www\.trytrackr\.com[^\s)]*/g) ?? [];
        expect(links.length).toBeGreaterThan(10);
        expect(links.filter((link) => !open(new URL(link).pathname))).toEqual([]);
    });
});
