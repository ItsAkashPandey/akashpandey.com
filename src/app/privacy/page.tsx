import fs from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";

/** Rendered straight from src/data/privacy.md at build time. */
function readPrivacyPolicy() {
  return fs.readFileSync(
    path.join(process.cwd(), "src", "data", "privacy.md"),
    "utf-8",
  );
}

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return "";
}

export default function PrivacyPage() {
  const policy = readPrivacyPolicy();
  const sections = [...policy.matchAll(/^## (.+)$/gm)].map((match) =>
    match[1].trim(),
  );

  return (
    <article className="page-shell">
      <header className="page-heading">
        <h1 className="title">privacy policy.</h1>
        <p className="page-lede">
          What this site collects, why, and how to ask for it to be removed.
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
        <nav
          aria-label="On this page"
          className="lg:sticky lg:top-28 lg:self-start"
        >
          <h2 className="mb-3 text-sm font-medium">On this page</h2>
          <ol className="flex flex-col gap-0.5">
            {sections.map((title) => (
              <li key={title}>
                <a
                  href={`#${slug(title)}`}
                  className="text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04] block rounded-[8px] px-2 py-1.5 text-sm transition-colors"
                >
                  {title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="prose dark:prose-invert prose-headings:tracking-[-0.02em] prose-headings:font-semibold prose-h2:scroll-mt-28 prose-h2:mt-12 prose-p:leading-relaxed max-w-[68ch]">
          <ReactMarkdown
            components={{
              h2: ({ children }) => (
                <h2 id={slug(textOf(children))}>{children}</h2>
              ),
            }}
          >
            {policy}
          </ReactMarkdown>
        </div>
      </div>
    </article>
  );
}
