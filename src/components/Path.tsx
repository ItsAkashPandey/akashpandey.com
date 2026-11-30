import Icon from "@/components/Icon";
import { getCareer, getEducation } from "@/lib/content";
import type { Experience } from "@/lib/schemas";
import Image from "next/image";

/** One organisation: its logo, centred in a tile, then each role or degree. */
function Entry({ experience }: { experience: Experience }) {
  const { name, href, logo, logos, positions } = experience;
  const mark = (logos ?? (logo ? [logo] : []))[0];

  return (
    <li className="grid grid-cols-[48px_minmax(0,1fr)] gap-4 py-6 first:pt-0 last:pb-0">
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={name}
        className="press grid size-12 place-items-center rounded-[14px] bg-white p-2 shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.12),var(--e-1)]"
      >
        {mark && (
          <Image
            src={mark}
            alt=""
            width={64}
            height={64}
            className="size-full object-contain"
          />
        )}
      </a>
      <div className="flex min-w-0 flex-col gap-3">
        <h3 className="pt-0.5 text-base leading-snug font-semibold tracking-[-0.01em]">
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-[hsl(var(--accent-ink))]"
          >
            {name}
          </a>
        </h3>
        <ul className="flex flex-col gap-3">
          {positions.map((position) => (
            <li key={`${position.title}-${position.start}`} className="flex flex-col gap-1">
              <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                <span className="text-foreground/85 text-[15px] font-medium">{position.title}</span>
                <span className="text-muted-foreground font-mono text-xs tabular-nums">
                  {position.start} – {position.end ?? "Present"}
                </span>
              </p>
              {position.description?.map((line) => (
                <p key={line} className="text-muted-foreground max-w-[62ch] text-sm leading-relaxed">
                  {line}
                </p>
              ))}
              {position.links && position.links.length > 0 && (
                <span className="mt-1 flex flex-wrap gap-2">
                  {position.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="chip press hover:bg-foreground/[0.09]"
                    >
                      <Icon name={link.icon} className="size-3" />
                      {link.name}
                    </a>
                  ))}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

/**
 * Work and study side by side, each under its own heading, so neither hides
 * behind a tab. The map's popups link to /#work and /#education.
 */
export default function Path() {
  const columns = [
    { id: "work", title: "experience", items: getCareer() },
    { id: "education", title: "education", items: getEducation() },
  ];

  return (
    <div className="grid gap-14 lg:grid-cols-2 lg:gap-16">
      {columns.map((column) => (
        <section
          key={column.id}
          id={column.id}
          aria-labelledby={`${column.id}-heading`}
          className="flex scroll-mt-28 flex-col gap-8"
        >
          <h2 id={`${column.id}-heading`} className="section-title">
            {column.title}
          </h2>
          <ul className="rows">
            {column.items.map((item) => (
              <Entry key={item.name} experience={item} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
