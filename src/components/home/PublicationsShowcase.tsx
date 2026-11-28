/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs and the 3D renders; next/image would re-encode them */
import TiltFrame from "@/components/fx/TiltFrame";
import { getPublications } from "@/lib/content";
import {
  publicationHref,
  publicationLink,
  publicationVenue,
} from "@/lib/content-utils";
import { getPhoto } from "@/lib/photos";
import { photoSrcSet } from "@/lib/photo";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

/**
 * The newest published paper leads with its graphical abstract, which rises
 * into place as it scrolls in and leans toward the pointer; the next three
 * follow as plain rows.
 */
export default function PublicationsShowcase() {
  const all = getPublications();
  const published = all
    .filter((publication) => publication.status === "Published")
    .sort((a, b) => b.year - a.year);
  const featured =
    published.find((publication) => publication.media?.length) ?? published[0];
  const rest = published
    .filter((publication) => publication !== featured)
    .slice(0, 3);
  if (!featured) return null;

  const media = featured.media?.[0];
  const photo = media ? getPhoto(media.image) : null;
  const link = publicationLink(featured);

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
      <article className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center lg:col-span-2 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        {photo && media && (
          <Link
            href={publicationHref(featured.slug)}
            className="pop block rounded-[24px]"
          >
            <TiltFrame>
              <div className="relative overflow-hidden rounded-[24px] bg-white p-3 shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),var(--e-3)] sm:p-4">
                <img
                  src={photo.src}
                  srcSet={photoSrcSet(photo) || undefined}
                  sizes="(min-width: 1024px) 600px, 92vw"
                  width={photo.width}
                  height={photo.height}
                  alt={media.alt}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full rounded-[14px]"
                />
              </div>
            </TiltFrame>
          </Link>
        )}
        <div className="flex flex-col items-start gap-4">
          <p className="mono-label">
            {featured.year}, {featured.type}
            {featured.journalQuartile ? `, ${featured.journalQuartile}` : ""}
          </p>
          <h3 className="text-2xl leading-tight font-semibold tracking-[-0.025em] sm:text-[1.75rem]">
            <Link
              href={publicationHref(featured.slug)}
              className="transition-colors hover:text-[hsl(var(--accent-ink))]"
            >
              {featured.title}
            </Link>
          </h3>
          <p className="text-muted-foreground">{featured.authors}</p>
          <p className="text-foreground/85 font-medium">
            {publicationVenue(featured)}
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            <Link
              href={publicationHref(featured.slug)}
              className="press bg-primary text-primary-foreground inline-flex h-10 items-center rounded-[10px] px-4 text-[15px] font-medium"
            >
              Read the summary
            </Link>
            {link && (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="press bg-card hover:bg-accent inline-flex h-10 items-center gap-1.5 rounded-[10px] px-4 text-[15px] font-medium shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.16),0_1px_2px_rgb(10_14_22/0.06)]"
              >
                {link.label}
                <ArrowUpRight className="size-4" aria-hidden />
              </a>
            )}
          </div>
        </div>
      </article>

      <ol className="rows lg:col-span-2">
        {rest.map((publication) => (
          <li key={publication.id}>
            <Link
              href={publicationHref(publication.slug)}
              className="group grid gap-1 py-5 sm:grid-cols-[88px_minmax(0,1fr)_minmax(0,0.5fr)] sm:items-baseline sm:gap-6"
            >
              <span className="mono-label">{publication.year}</span>
              <span className="text-[17px] leading-snug font-medium tracking-[-0.01em] transition-colors group-hover:text-[hsl(var(--accent-ink))]">
                {publication.title}
              </span>
              <span className="text-muted-foreground text-sm sm:text-right">
                {publicationVenue(publication)}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
