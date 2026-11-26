#!/usr/bin/env node
// Builds pseo-sitemap.xml from every pseo-pages/*.html file. Run: node scripts/generate-pseo-sitemap.js
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const PAGES_DIR = path.join(ROOT, "pseo-pages");
const SITE = "https://smkinterior.in"; // fallback when a page has no canonical tag

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

const urls = fs.readdirSync(PAGES_DIR)
  .filter((f) => f.endsWith(".html"))
  .sort()
  .map((file) => {
    const html = fs.readFileSync(path.join(PAGES_DIR, file), "utf8");
    if (/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html)) return null;
    const canonical = (html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) || [])[1];
    const loc = canonical || `${SITE}/pseo-pages/${file}`;
    const rawDate = (html.match(/"dateModified"\s*:\s*"([^"]+)"/) || html.match(/"datePublished"\s*:\s*"([^"]+)"/) || [])[1];
    const d = rawDate && new Date(rawDate);
    const lastmod = d && !isNaN(d) ? `\n    <lastmod>${d.toISOString().slice(0, 10)}</lastmod>` : "";
    return `  <url>\n    <loc>${esc(loc)}</loc>${lastmod}\n  </url>`;
  })
  .filter(Boolean);

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
fs.writeFileSync(path.join(ROOT, "pseo-sitemap.xml"), xml);
console.log(`pseo-sitemap.xml: ${urls.length} URL(s)`);
