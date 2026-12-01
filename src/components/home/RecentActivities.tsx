/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs; next/image would re-encode them */
import { getActivityListItems } from "@/components/Activities";
import { activityHref, formatActivityDate } from "@/lib/content-utils";
import { photoSrcSet } from "@/lib/photo";
import Link from "next/link";
import type { CSSProperties } from "react";

/**
 * The newest activities as justified rows: every cover photo at its own
 * shape, nothing cropped, read left to right like a contact sheet. On wide
 * screens they come in fixed rows of three, so the last row fills the line
 * as well; narrower screens let them wrap.
 */
const PER_ROW = 3;

export default function RecentActivities({ limit = 6 }: { limit?: number }) {
  const items = getActivityListItems()
    .filter((activity) => activity.photos.length > 0)
    .slice(0, limit);
  const rows = Array.from(
    { length: Math.ceil(items.length / PER_ROW) },
    (_, index) => items.slice(index * PER_ROW, index * PER_ROW + PER_ROW),
  );

  return (
    <div className="justified justified--rows">
      {rows.map((row) => (
        <ul key={row[0].slug} className="justified-row">
          {row.map((activity) => {
            const photo = activity.photos[0];
            const ratio =
              photo.width && photo.height ? photo.width / photo.height : 4 / 3;
            return (
              <li
                key={activity.slug}
                style={{ "--ar": ratio.toFixed(3) } as CSSProperties}
              >
                <Link
                  href={activityHref(activity.slug)}
                  className="group flex flex-col gap-3 rounded-[16px]"
                >
                  <span className="bg-muted block overflow-hidden rounded-[16px] shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.08),var(--e-1)] transition-[translate,box-shadow] duration-300 ease-[var(--ease)] group-hover:-translate-y-1 group-hover:shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),var(--e-3)]">
                    <img
                      src={photo.src}
                      srcSet={photoSrcSet(photo) || undefined}
                      sizes="(min-width: 1024px) 460px, (min-width: 640px) 50vw, 92vw"
                      width={photo.width}
                      height={photo.height}
                      alt={activity.name}
                      loading="lazy"
                      decoding="async"
                      style={{ aspectRatio: ratio }}
                      className="block h-auto w-full"
                    />
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="text-muted-foreground font-mono text-[13px]">
                      {formatActivityDate(activity.date, {
                        month: "short",
                        year: "numeric",
                      })}
                      {activity.location ? `, ${activity.location}` : ""}
                    </span>
                    <span className="text-base leading-snug font-medium text-pretty transition-colors group-hover:text-[hsl(var(--accent-ink))]">
                      {activity.name}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}
