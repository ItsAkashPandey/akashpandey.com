import { Experience } from "@/lib/schemas";
import Image from "next/image";
import Link from "next/link";
import Icon from "./Icon";
import { badgeVariants } from "./ui/Badge";

interface Props {
  experience: Experience;
}

export default function TimelineItem({ experience }: Props) {
  const { name, href, logo, logos, positions } = experience;
  const logoArray = logos || (logo ? [logo] : []);

  return (
    <li className="timeline-entry relative ml-4 py-5 sm:ml-5 sm:py-6">
      <div className="absolute top-5 -left-[2.35rem] flex flex-col sm:top-6 sm:-left-[2.7rem]">
        {logoArray.map((logoSrc, idx) => {
          return (
            <Link
              key={idx}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="timeline-mark flex size-9 items-center justify-center overflow-hidden rounded-[10px] bg-white shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.14),var(--e-1)] transition-transform duration-200 hover:scale-[1.04] sm:size-10"
            >
              <Image
                src={logoSrc}
                alt={name}
                width={44}
                height={44}
                className="size-full object-contain"
              />
            </Link>
          );
        })}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-start gap-1.5">
        <h3 className="text-base leading-tight font-semibold tracking-[-0.01em]">
          <Link
            href={href}
            target="_blank"
            rel="noreferrer"
            className="w-fit transition-colors hover:text-[hsl(var(--accent-ink))]"
          >
            {name}
          </Link>
        </h3>
        <div className="flex flex-col gap-1.5">
          {positions.map((position) => (
            <div key={`${position.title}-${position.start}`}>
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <p className="text-foreground/80 min-w-0 text-sm leading-tight font-medium">
                  {position.title}
                </p>
                <p className="text-muted-foreground font-mono text-xs tabular-nums">
                  <span>{position.start}</span>
                  <span>{" – "}</span>
                  <span>{position.end ?? "Present"}</span>
                </p>
              </div>
              {position.description && (
                <ul className="marker:text-foreground/30 mt-2 ml-4 list-outside list-disc space-y-1">
                  {position.description.map((desc, i) => (
                    <li
                      key={i}
                      className="text-muted-foreground max-w-[68ch] pr-0 text-sm leading-relaxed sm:pr-2"
                    >
                      {desc}
                    </li>
                  ))}
                </ul>
              )}
              {position.links && position.links.length > 0 && (
                <div className="mt-2 flex flex-row flex-wrap items-start gap-2">
                  {position.links.map((link) => (
                    <a
                      href={link.href}
                      key={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${badgeVariants()} flex gap-2`}
                    >
                      <Icon name={link.icon} className="size-3" />
                      {link.name}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </li>
  );
}
