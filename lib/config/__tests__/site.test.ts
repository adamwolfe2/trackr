import fs from "fs";
import path from "path";
import { describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import { ICP_PAGES } from "@/data/icp-pages.seed";
import { INDUSTRY_PAGES } from "@/data/industries.seed";
import { USE_CASE_PAGES } from "@/data/use-cases.seed";
import { VS_PAGES } from "@/data/vs-pages.seed";
import { getAllPosts } from "@/lib/blog";
import { SITE_URL } from "../site";

vi.mock("@/lib/db", () => {
    const rows = { innerJoin: () => rows, where: async () => [] };
    return { db: { select: () => ({ from: () => rows }) } };
});

const ROOT = process.cwd();
const BARE_HOST = "https://trytrackr.com";
const PRIVATE = /^app\/(\(dashboard\)|\(architect\)|admin|api|onboarding|invite)\//;
/** Unlisted links sent to one person, and pages that only redirect. */
const NO_CANONICAL = [
    "app/audit/share/[token]/page.tsx",
    "app/research/templates/page.tsx",
    "app/scorecard/[slug]/page.tsx",
    "app/share/[token]/page.tsx",
    "app/share/report/[token]/page.tsx",
    "app/stack/[slug]/page.tsx",
];

const CANONICAL = /canonical: (SITE_URL|`\$\{SITE_URL\}\/)/;
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf-8");
const publicFiles = fs
    .readdirSync(path.join(ROOT, "app"), { recursive: true, encoding: "utf-8" })
    .map((file) => `app/${file}`)
    .filter((file) => /(^|\/)(page|layout)\.tsx$/.test(file) && !PRIVATE.test(file));

describe("canonical host", () => {
    it("puts every sitemap URL on the www host", async () => {
        const { default: sitemap } = await import("@/app/sitemap");
        const urls = (await sitemap()).map((entry) => entry.url);
        expect(urls.length).toBeGreaterThan(100);
        expect(urls.filter((url) => new URL(url).origin !== SITE_URL)).toEqual([]);
    });

    it("points robots.txt and llms.txt at the www host", () => {
        expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`);
        for (const file of ["public/robots.txt", "public/llms.txt"]) {
            expect(read(file)).not.toContain(BARE_HOST);
        }
        expect(read("public/robots.txt")).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
        expect(read("public/llms.txt")).toContain(SITE_URL);
    });

    it("never hardcodes the bare host in a public page", () => {
        expect(publicFiles.length).toBeGreaterThan(40);
        expect(publicFiles.filter((file) => read(file).includes(BARE_HOST))).toEqual([]);
    });

    it("gives every public page its own canonical on the www host", () => {
        const missing = publicFiles.filter((file) => {
            if (!file.endsWith("page.tsx") || NO_CANONICAL.includes(file)) return false;
            const layout = file.replace(/page\.tsx$/, "layout.tsx");
            return !CANONICAL.test(read(file)) && !(publicFiles.includes(layout) && CANONICAL.test(read(layout)));
        });
        expect(missing).toEqual([]);
    });

    it("points each page's canonical at that page's own path", () => {
        const wrong = publicFiles.filter((file) => {
            const paths = [...read(file).matchAll(/canonical: (?:SITE_URL|`\$\{SITE_URL\}([^`]*)`)/g)].map((m) =>
                (m[1] ?? "").replace(/\$\{[^}]+\}/g, "*"),
            );
            const own = file
                .replace(/^app|\/(page|layout)\.tsx$/g, "")
                .replace(/\/\([^)]+\)|\/\[\[[^\]]+\]\]/g, "")
                .replace(/\[[^\]]+\]/g, "*");
            return paths.length > 0 && !paths.includes(own);
        });
        expect(wrong).toEqual([]);
    });
});

describe("page titles", () => {
    it("adds no brand suffix in the root layout, because pages write their own", () => {
        expect(read("app/layout.tsx")).not.toMatch(/template:/);
    });

    it("adds no brand suffix to seeded titles, which already carry it", () => {
        expect(publicFiles.filter((file) => /`\$\{page\.title\}[^`]*Trackr/.test(read(file)))).toEqual([]);
    });

    it("names the brand once in every seeded title", () => {
        const titles = [...VS_PAGES, ...ICP_PAGES, ...INDUSTRY_PAGES, ...USE_CASE_PAGES].map((page) => page.title);
        expect(titles.filter((title) => title.split("Trackr").length !== 2)).toEqual([]);
    });

    it("keeps rewritten search titles and descriptions short enough to show in full", () => {
        const rewritten = getAllPosts().filter((post) => post.seoTitle || post.seoDescription);
        expect(rewritten.length).toBeGreaterThan(0);
        expect(rewritten.filter((p) => (p.seoTitle ?? "").length > 60 || (p.seoDescription ?? "").length > 155)).toEqual([]);
    });
});
