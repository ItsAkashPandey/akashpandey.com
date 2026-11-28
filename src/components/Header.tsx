"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import routesData from "@/data/routes.json";
import { cn } from "@/lib/utils";
import { LayoutGroup, motion } from "framer-motion";
import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import ChatToggle from "./ChatToggle";
import SearchTrigger from "./search/SearchTrigger";
import SiteMark from "./SiteMark";
import ThemeToggle from "./ThemeToggle";

const navLinks = routesData.routes
  .filter((route) => route.showInNav)
  .map((route) => ({
    name: route.name,
    href: route.path,
    title: route.description,
  }));

function isCurrent(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  // The bar lifts a little once the page moves under it.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const current = navLinks.find((nav) => isCurrent(pathname, nav.href))?.href;
  const indicator = hovered ?? current ?? null;

  return (
    <header className="sticky top-0 z-50 pt-2 sm:pt-3">
      <div className="site-shell">
        <nav
          aria-label="Main"
          className={cn(
            "glass flex h-14 items-center gap-2 rounded-[18px] pr-1.5 pl-3 transition-shadow duration-300 sm:pl-4",
            !scrolled && "shadow-[var(--glass-hi),var(--glass-ring),var(--e-1)]",
          )}
        >
          <Link
            href="/"
            className="press group -ml-1 flex items-center gap-2.5 rounded-[10px] px-1 py-1"
            aria-label="akash pandey, home"
          >
            <SiteMark className="transition-transform duration-300 ease-out group-hover:-rotate-6" />
            <span className="text-[15px] font-semibold tracking-[-0.02em] whitespace-nowrap">
              akash pandey
            </span>
          </Link>

          <LayoutGroup id="main-nav">
            <ul
              className="relative ml-4 hidden items-center md:flex"
              onPointerLeave={() => setHovered(null)}
            >
              {navLinks.map((nav) => {
                const active = current === nav.href;
                return (
                  <li key={nav.href} className="relative">
                    {indicator === nav.href && (
                      <motion.span
                        layoutId="nav-indicator"
                        aria-hidden
                        className={cn(
                          "absolute inset-0 rounded-[10px]",
                          active && !hovered
                            ? "bg-foreground/[0.08]"
                            : "bg-foreground/[0.05]",
                        )}
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 36,
                        }}
                      />
                    )}
                    <Link
                      href={nav.href}
                      title={nav.title}
                      aria-current={active ? "page" : undefined}
                      onPointerEnter={() => setHovered(nav.href)}
                      onFocus={() => setHovered(nav.href)}
                      onBlur={() => setHovered(null)}
                      className={cn(
                        "relative block rounded-[10px] px-3 py-2 text-sm font-medium capitalize transition-colors duration-150",
                        active
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {nav.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </LayoutGroup>

          <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
            <SearchTrigger />
            <ChatToggle />
            <ThemeToggle />
            <div className="md:hidden">
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    aria-label="Open navigation menu"
                    className="header-icon-button press"
                  >
                    <Menu className="size-5" aria-hidden />
                  </button>
                </DialogTrigger>
                <DialogContent className="glass-strong top-3 right-3 left-3 w-auto max-w-none translate-x-0 translate-y-0 gap-0 rounded-[22px] p-2 pt-14 data-[state=closed]:slide-out-to-top-2 data-[state=open]:slide-in-from-top-2 data-[state=closed]:zoom-out-100 data-[state=open]:zoom-in-100 sm:top-3 sm:left-auto sm:w-80 sm:rounded-[22px]">
                  <DialogTitle className="sr-only">Navigation</DialogTitle>
                  <DialogDescription className="sr-only">
                    Pages on Akash&apos;s site.
                  </DialogDescription>
                  <nav aria-label="Main">
                    <ul className="flex flex-col">
                      {navLinks.map((nav, index) => {
                        const active = current === nav.href;
                        return (
                          <motion.li
                            key={nav.href}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              delay: 0.04 + index * 0.04,
                              duration: 0.28,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          >
                            <Link
                              href={nav.href}
                              onClick={() => setOpen(false)}
                              aria-current={active ? "page" : undefined}
                              className={cn(
                                "press flex h-14 items-center justify-between rounded-[14px] px-4 text-2xl font-semibold tracking-[-0.025em] capitalize",
                                active
                                  ? "bg-foreground/[0.07] text-foreground"
                                  : "text-foreground/80 hover:bg-foreground/[0.04]",
                              )}
                            >
                              {nav.name}
                              {active && (
                                <span className="mono-label">you are here</span>
                              )}
                            </Link>
                          </motion.li>
                        );
                      })}
                    </ul>
                  </nav>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
