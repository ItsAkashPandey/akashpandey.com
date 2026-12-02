/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs; next/image would re-encode them */
import { getPublications } from "@/lib/content";
import { publicationHref, publicationVenue } from "@/lib/content-utils";
import { getPhoto } from "@/lib/photos";
import { photoSrcSet } from "@/lib/photo";
import Link from "next/link";

/**
 * The four newest published papers, side by side and of equal weight: each
 * one's figure printed on a sheet, with two more sheets under it that fan
 * out on hover.
 */
export default function PublicationsShowcase() {
  const papers = getPublications()
    .filter((publication) => publication.status === "Published")
    .sort((a, b) => b.year - a.year)
    .slice(0, 4);

  return (
    <ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-4">
      {papers.map((paper) => {
        const media = paper.media?.[0];
        const photo = media ? getPhoto(media.image) : null;
        return (
          <li key={paper.id}>
            <Link
              href={publicationHref(paper.slug)}
              className="group grid h-full grid-cols-[132px_minmax(0,1fr)] items-start gap-4 rounded-[18px] sm:flex sm:flex-col sm:gap-5"
            >
              <div className="sheet rounded-[12px] sm:rounded-[16px]">
                <div className="sheet-top bg-card grid aspect-[4/3] place-items-center overflow-hidden rounded-[12px] p-1.5 sm:rounded-[16px] sm:p-3 shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),var(--e-1)] dark:bg-white">
                  {photo && media ? (
                    <img
                      src={photo.src}
                      srcSet={photoSrcSet(photo) || undefined}
                      sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 200px"
                      alt={media.alt}
                      loading="lazy"
                      decoding="async"
                      className="max-h-full w-auto max-w-full rounded-[6px] object-contain sm:rounded-[8px]"
                    />
                  ) : (
                    <span className="text-muted-foreground px-4 text-center text-sm font-medium text-balance">
                      {publicationVenue(paper)}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <p className="mono-label">
                  {paper.year}, {paper.type.toLowerCase()}
                </p>
                <h3 className="line-clamp-4 text-base sm:text-[17px] leading-snug font-semibold tracking-[-0.015em] text-pretty transition-colors group-hover:text-[hsl(var(--accent-ink))]">
                  {paper.title}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {publicationVenue(paper)}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
