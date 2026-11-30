import siteData from "@/data/site.json";
import type { MetadataRoute } from "next";

/**
 * Open to every crawler, search engines and AI crawlers alike; only the
 * admin pages and the API stay out. The AI crawlers are named so the choice
 * is on record: search citability (OAI-SearchBot, Claude-SearchBot,
 * PerplexityBot) and model training (GPTBot, ClaudeBot, Google-Extended,
 * Applebot-Extended, CCBot) are separate tokens, and both are allowed.
 */
const AI_CRAWLERS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Amazonbot",
  "DuckAssistBot",
  "Meta-ExternalAgent",
  "MistralAI-User",
  "cohere-ai",
  "CCBot",
];

const disallow = ["/admin/", "/api/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: AI_CRAWLERS, allow: "/", disallow },
    ],
    sitemap: `${siteData.url}/sitemap.xml`,
    host: siteData.url,
  };
}
