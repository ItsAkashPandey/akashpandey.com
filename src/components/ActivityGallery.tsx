/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs; next/image would re-encode them */
import { activityHref, formatActivityDate } from "@/lib/content-utils";
import { photoSrcSet } from "@/lib/photo";
import Link from "next/link";
import type { ActivityListItem } from "./ProgressiveActivitiesList";

/**
 * Every activity as one cover photo in a masonry wall. The title, date and
 * place sit on the photo and come up on hover or focus (always on phones,
 * where there is no hover). Activities without a photo are left out.
 */
export default function ActivityGallery({
  activities,
}: {
  activities: ActivityListItem[];
}) {
  const items = activities.filter((activity) => activity.photos.length > 0);
  return (
    <ul className="columns-1 gap-4 [column-fill:_balance] sm:columns-2 xl:columns-3">
      {items.map((activity, index) => {
        const photo = activity.photos[0];
        const ratio =
          photo.width && photo.height ? photo.width / photo.height : 4 / 3;
        return (
          <li key={activity.slug} className="mb-4 break-inside-avoid">
            <Link
              href={activityHref(activity.slug)}
              className="group bg-muted relative block overflow-hidden rounded-[20px] shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),var(--e-1)] transition-[translate,box-shadow] duration-500 ease-[var(--ease)] hover:-translate-y-1 hover:shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.12),var(--e-3)] focus-visible:-translate-y-1"
            >
              <img
                src={photo.src}
                srcSet={photoSrcSet(photo) || undefined}
                sizes="(min-width: 1280px) 380px, (min-width: 640px) 45vw, 92vw"
                width={photo.width}
                height={photo.height}
                alt=""
                loading={index < 3 ? "eager" : "lazy"}
                decoding="async"
                style={{ aspectRatio: ratio }}
                className="block h-auto w-full transition-transform duration-700 ease-[var(--ease)] group-hover:scale-[1.04]"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/75 via-black/30 to-transparent opacity-100 transition-opacity duration-500 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:opacity-100"
              />
              <span className="absolute inset-x-0 bottom-0 flex translate-y-0 flex-col gap-1 p-4 text-white transition-[opacity,translate] duration-500 ease-[var(--ease)] [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:translate-y-0 [@media(hover:hover)]:group-focus-visible:opacity-100">
                <span className="font-mono text-[12px] text-white/80">
                  {formatActivityDate(activity.date, {
                    month: "short",
                    year: "numeric",
                  })}
                  {activity.location ? `, ${activity.location}` : ""}
                </span>
                <span className="text-[17px] leading-snug font-semibold text-balance">
                  {activity.name}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
