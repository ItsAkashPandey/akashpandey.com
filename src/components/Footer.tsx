import ContourBand from "@/components/fx/ContourBand";
import routesData from "@/data/routes.json";
import Link from "next/link";
import CurrentYear from "./CurrentYear";
import SiteMark from "./SiteMark";
import Socials from "./Socials";

const pages = routesData.routes.filter((route) => route.showInNav);

const more = [
  { name: "Résumé", href: "/resume.pdf", external: true },
  { name: "RSS", href: "/activities/feed.xml" },
  { name: "Privacy", href: "/privacy" },
  {
    name: "Source",
    href: "https://github.com/ItsAkashPandey/akashpandey.com",
    external: true,
  },
];

const EMAIL = "akash_k@ce.iitr.ac.in";

const linkClass =
  "text-muted-foreground hover:text-foreground inline-flex min-h-9 items-center rounded-[6px] text-[15px] transition-colors duration-150";

/**
 * One panel with contour lines running under it: the mark and name as the
 * headline, the address to write to and the profiles under it, the pages and
 * the other links in two columns, and the copyright along the bottom. No
 * tagline.
 */
export default function Footer() {
  return (
    <footer className="relative z-10 mt-6 w-full pb-5 sm:pb-6">
      <div className="site-shell">
        <div className="surface relative isolate overflow-hidden rounded-[28px]">
          <ContourBand lines={9} seed={7} className="contour-band--fill -z-10" />
          <div className="flex flex-col gap-12 px-6 pt-10 pb-6 sm:px-10 sm:pt-14">
            <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
              <div className="flex min-w-0 flex-col gap-6">
                <Link
                  href="/"
                  className="flex w-fit items-center gap-3.5 rounded-[12px]"
                >
                  <SiteMark className="size-12 sm:size-14" />
                  <span className="headline text-[clamp(2rem,1.2rem+3vw,3.4rem)] leading-none">
                    akash pandey
                  </span>
                </Link>
                <a
                  href={`mailto:${EMAIL}`}
                  className="link-ink w-fit text-[15px] font-medium underline decoration-current/30 underline-offset-4"
                >
                  {EMAIL}
                </a>
                <Socials />
              </div>

              <nav
                aria-label="Footer"
                className="grid shrink-0 grid-cols-2 gap-x-14 gap-y-1"
              >
                <ul className="flex flex-col">
                  {pages.map((page) => (
                    <li key={page.path}>
                      <Link
                        href={page.path}
                        className={`${linkClass} capitalize`}
                      >
                        {page.name}
                      </Link>
                    </li>
                  ))}
                </ul>
                <ul className="flex flex-col">
                  {more.map((item) => (
                    <li key={item.href}>
                      {item.external ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener"
                          className={linkClass}
                        >
                          {item.name}
                        </a>
                      ) : (
                        <Link href={item.href} className={linkClass}>
                          {item.name}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <div className="hairline flex flex-wrap items-center justify-between gap-4 pt-6">
              <p className="text-muted-foreground text-sm">Dr. Akash Kumar</p>
              <p className="text-muted-foreground text-sm">
                &copy; <CurrentYear /> akashpandey.com
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
