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

const linkClass =
  "text-muted-foreground hover:text-foreground inline-flex min-h-8 items-center rounded-[6px] text-sm transition-colors duration-150";

export default function Footer() {
  return (
    <footer className="relative z-10 mt-6 w-full pb-5 sm:pb-6">
      <div className="site-shell">
        <div className="surface flex flex-col gap-10 rounded-[28px] px-6 pt-8 pb-6 sm:px-10 sm:pt-10">
          <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
            <div className="flex max-w-xs flex-col gap-4">
              <Link
                href="/"
                className="flex w-fit items-center gap-2.5 rounded-[10px]"
              >
                <SiteMark />
                <span className="headline text-[17px] leading-none">
                  akash pandey
                </span>
              </Link>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Crop and forest phenology from towers, drones and satellites.
                IIT Roorkee and Bhoomicam.
              </p>
            </div>

            <nav
              aria-label="Footer"
              className="grid grid-cols-2 gap-x-14 gap-y-1 sm:grid-cols-[auto_auto]"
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

          <div className="hairline flex flex-col-reverse gap-5 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-muted-foreground text-xs">
              &copy; <CurrentYear /> akashpandey.com
            </p>
            <Socials />
          </div>
        </div>
      </div>
    </footer>
  );
}
