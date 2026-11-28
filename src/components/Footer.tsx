import routesData from "@/data/routes.json";
import Link from "next/link";
import CurrentYear from "./CurrentYear";
import SiteMark from "./SiteMark";
import Socials from "./Socials";

/** Set in next.config.mjs from the last commit's date. */
const LAST_UPDATED = process.env.SITE_LAST_UPDATED;

const pages = routesData.routes.filter((route) => route.showInNav);

const linkClass =
  "text-muted-foreground hover:text-foreground rounded-[6px] text-sm transition-colors duration-150";

export default function Footer() {
  return (
    <footer className="site-footer relative z-10 mt-16 w-full">
      <div className="site-shell grid gap-10 pt-12 pb-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex max-w-sm flex-col gap-5">
          <Link
            href="/"
            className="flex w-fit items-center gap-2.5 rounded-[10px]"
          >
            <SiteMark />
            <span className="text-[15px] font-semibold tracking-[-0.02em]">
              akash pandey
            </span>
          </Link>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Geospatial researcher at IIT Roorkee, working on crop and forest
            phenology from towers, drones and satellites.
          </p>
          <Socials />
        </div>

        <nav aria-label="Footer" className="flex flex-col gap-3">
          <h2 className="text-sm font-medium">Pages</h2>
          <ul className="flex flex-col gap-2">
            {pages.map((page) => (
              <li key={page.path}>
                <Link href={page.path} className={`${linkClass} capitalize`}>
                  {page.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-medium">More</h2>
          <ul className="flex flex-col gap-2">
            <li>
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noopener"
                className={linkClass}
              >
                Résumé (PDF)
              </a>
            </li>
            <li>
              <a href="/activities/feed.xml" className={linkClass}>
                Activities feed (RSS)
              </a>
            </li>
            <li>
              <Link href="/privacy" className={linkClass}>
                Privacy
              </Link>
            </li>
            <li>
              <a
                href="https://github.com/ItsAkashPandey/akashpandey.com"
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                Source on GitHub
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="site-shell">
        <div className="hairline text-muted-foreground flex flex-col gap-1 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; <CurrentYear /> akashpandey.com. Built with Next.js, Tailwind
            and a lot of tea.
          </p>
          {LAST_UPDATED && (
            <p className="font-mono">
              Updated{" "}
              <time dateTime={LAST_UPDATED}>
                {new Intl.DateTimeFormat("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  timeZone: "UTC",
                }).format(new Date(`${LAST_UPDATED}T00:00:00Z`))}
              </time>
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
