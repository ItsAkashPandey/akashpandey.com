/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs; next/image would re-encode them */
import { activityHref, formatActivityDate } from "@/lib/content-utils";
import { photoSrcSet } from "@/lib/photo";
import { MapPin } from "lucide-react";
import Link from "next/link";
import type { ActivityListItem } from "./ProgressiveActivitiesList";

/**
 * Every activity as one cover photo in an even grid: the same frame for each,
 * with its name and place always readable below. Activities without a photo
 * are left out.
 */
export default function ActivityGallery({
  activities,
}: {
  activities: ActivityListItem[];
}) {
  const items = activities.filter((activity) => activity.photos.length > 0);
  return (
    <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((activity, index) => {
        const photo = activity.photos[0];
        return (
          <li key={activity.slug}>
            <Link
              href={activityHref(activity.slug)}
              className="group flex h-full flex-col gap-3.5 rounded-[20px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[hsl(var(--ring))]"
            >
              <span className="bg-muted relative block aspect-[4/3] w-full overflow-hidden rounded-[20px] shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),var(--e-1)] transition-shadow duration-500 ease-[var(--ease)] group-hover:shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.12),var(--e-3)]">
                <img
                  src={photo.src}
                  srcSet={photoSrcSet(photo) || undefined}
                  sizes="(min-width: 1280px) 380px, (min-width: 640px) 45vw, 92vw"
                  width={photo.width}
                  height={photo.height}
                  alt=""
                  loading={index < 3 ? "eager" : "lazy"}
                  decoding="async"
                  className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-[var(--ease)] group-hover:scale-[1.035] motion-reduce:transition-none"
                />
                <span className="absolute top-3 left-3 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[12px] text-white backdrop-blur-md">
                  {formatActivityDate(activity.date, {
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </span>
              <span className="flex flex-col gap-1.5 px-1">
                <span className="line-clamp-2 text-[17px] leading-snug font-semibold tracking-[-0.015em] text-pretty transition-colors group-hover:text-[hsl(var(--accent-ink))]">
                  {activity.name}
                </span>
                <span className="text-muted-foreground flex items-start gap-1.5 text-sm">
                  <MapPin className="mt-[3px] size-3.5 shrink-0" aria-hidden />
                  <span className="line-clamp-2">{activity.location}</span>
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
