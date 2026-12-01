import Icon from "@/components/Icon";
import { getCareer, getEducation } from "@/lib/content";
import type { Experience } from "@/lib/schemas";
import Image from "next/image";

/**
 * One organisation on the rail: its logo in a raised tile, then each role or
 * degree with its dates in a readable pill. A hairline runs down from the
 * tile to the next organisation, so each column reads as one path.
 */
function Entry({ experience }: { experience: Experience }) {
  const { name, href, logo, logos, positions } = experience;
  const mark = (logos ?? (logo ? [logo] : []))[0];

  return (
    <li className="path-entry grid grid-cols-[56px_minmax(0,1fr)] gap-x-5 pb-10 last:pb-0">
      <div className="relative flex justify-center">
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={name}
          className="path-logo press relative z-10 grid size-14 place-items-center rounded-[16px] p-2.5"
        >
          {mark && (
            <Image
              src={mark}
              alt=""
              width={72}
              height={72}
              className="size-full object-contain"
            />
          )}
        </a>
        <span aria-hidden className="path-rail" />
      </div>

      <div className="flex min-w-0 flex-col gap-4 pt-1">
        <h4 className="text-[17px] leading-snug font-semibold tracking-[-0.01em]">
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-[hsl(var(--accent-ink))]"
          >
            {name}
          </a>
        </h4>
        <ul className="flex flex-col gap-5">
          {positions.map((position) => (
            <li
              key={`${position.title}-${position.start}`}
              className="flex flex-col gap-1.5"
            >
              <p className="text-foreground/90 text-base leading-snug font-medium">
                {position.title}
              </p>
              <p className="path-dates w-fit">
                {position.start} – {position.end ?? "Present"}
              </p>
              {position.description?.map((line) => (
                <p
                  key={line}
                  className="text-muted-foreground max-w-[62ch] text-[15px] leading-relaxed"
                >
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
 * Work and study side by side under one heading, each column its own path,
 * so neither hides behind a tab. The map's popups link to /#work and
 * /#education.
 */
export default function Path() {
  const columns = [
    { id: "work", title: "Experience", items: getCareer() },
    { id: "education", title: "Education", items: getEducation() },
  ];

  return (
    <div className="flex flex-col gap-12">
      <h2 id="path-heading" className="section-title">
        path so far
      </h2>
      <div className="grid gap-14 lg:grid-cols-2 lg:gap-16">
        {columns.map((column) => (
          <section
            key={column.id}
            id={column.id}
            aria-labelledby={`${column.id}-heading`}
            className="path-column flex scroll-mt-28 flex-col gap-8"
          >
            <h3
              id={`${column.id}-heading`}
              className="headline flex items-center gap-3 text-[1.6rem] leading-none"
            >
              {column.title}
              <span aria-hidden className="path-column__rule" />
            </h3>
            <ul>
              {column.items.map((item) => (
                <Entry key={item.name} experience={item} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
