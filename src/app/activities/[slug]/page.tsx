/* eslint-disable @next/next/no-img-element -- pre-sized files from scripts/build-images.mjs and the 3D renders; next/image would re-encode them */
import { ActivityBody, ActivityLinks } from "@/components/ActivityCard";
import PhotoGrid from "@/components/PhotoGrid";
import siteData from "@/data/site.json";
import { getActivityImages } from "@/lib/activity-images";
import { splitDescription } from "@/lib/collaborators";
import { getActivities, getActivity } from "@/lib/content";
import {
  activityHref,
  formatActivityDate,
  plainText,
  truncate,
} from "@/lib/content-utils";
import { photoSrcSet } from "@/lib/photo";
import { getPhotos } from "@/lib/photos";
import { getPlace } from "@/lib/places";
import { breadcrumbSchema, jsonLdProps } from "@/lib/structured-data";
import { ArrowLeft, ArrowRight, ListFilter, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";

type Params = { params: Promise<{ slug: string }> };

// Every activity page is built ahead of time; an unknown slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getActivities().map((activity) => ({ slug: activity.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const activity = getActivity(slug);
  if (!activity) return {};

  const description = truncate(
    plainText(splitDescription(activity.description).body),
    158,
  );
  return {
    title: activity.name,
    description,
    alternates: { canonical: activityHref(slug) },
    openGraph: {
      type: "article",
      title: activity.name,
      description,
      url: activityHref(slug),
      publishedTime: activity.date,
    },
    twitter: { card: "summary_large_image", title: activity.name, description },
  };
}

const CATEGORY_LABEL = { academic: "Academic", startup: "Startup" } as const;

export default async function ActivityPage({ params }: Params) {
  const { slug } = await params;
  const activity = getActivity(slug);
  if (!activity) notFound();

  const activities = getActivities();
  const index = activities.findIndex((item) => item.slug === slug);
  const newer = activities[index - 1];
  const older = activities[index + 1];
  const images = getActivityImages(activity);
  // One activity's photos, so every one of them gets a blur preview.
  const photos = getPhotos(images, Infinity);
  const place = getPlace(activity.place);

  const url = `${siteData.url}${activityHref(slug)}`;
  const description = truncate(
    plainText(splitDescription(activity.description).body),
    300,
  );
  const image = images.slice(0, 3).map((src) => `${siteData.url}${src}`);
  const where = {
    "@type": "Place",
    name: activity.location,
    address: {
      "@type": "PostalAddress",
      addressLocality: place.city,
      addressCountry: place.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      longitude: place.coordinates[0],
      latitude: place.coordinates[1],
    },
  };

  // Fieldwork was never something to attend, so it goes in as an article
  // about the visit rather than as an event.
  const activitySchema =
    activity.kind === "fieldwork"
      ? {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: activity.name,
          description,
          url,
          mainEntityOfPage: url,
          datePublished: activity.date,
          image,
          author: {
            "@type": "Person",
            "@id": `${siteData.url}/#akash`,
            name: "Akash Kumar",
            url: siteData.url,
          },
          contentLocation: where,
        }
      : {
          "@context": "https://schema.org",
          "@type": "Event",
          name: activity.name,
          startDate: activity.date,
          description,
          url,
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          location: where,
          image,
          performer: { "@id": `${siteData.url}/#akash` },
        };

  const cover = photos[0];
  const newerCover = newer
    ? getPhotos(getActivityImages(newer).slice(0, 1))[0]
    : undefined;
  const olderCover = older
    ? getPhotos(getActivityImages(older).slice(0, 1))[0]
    : undefined;

  return (
    <article className="page-shell gap-14">
      <script {...jsonLdProps(activitySchema)} />
      <script
        {...jsonLdProps(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Activities", path: "/activities" },
            { name: activity.name, path: activityHref(slug) },
          ]),
        )}
      />

      <div className="flex flex-col gap-8">
        <nav aria-label="Breadcrumb">
          <Link
            href={`/activities#${slug}`}
            className="press text-muted-foreground hover:text-foreground inline-flex h-9 items-center gap-1.5 rounded-[10px] pr-3 text-sm font-medium"
          >
            <ArrowLeft className="size-4" aria-hidden />
            All activities
          </Link>
        </nav>

        <header className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center">
          <div className="flex flex-col gap-5">
            <p className="flex flex-wrap items-center gap-2">
              <span className="chip">{CATEGORY_LABEL[activity.category]}</span>
              {activity.kind === "fieldwork" && (
                <span className="chip chip-accent">Fieldwork</span>
              )}
              <time dateTime={activity.date} className="mono-label ml-1">
                {formatActivityDate(activity.date, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </time>
            </p>
            {/* The activity card's heading morphs into this one. */}
            <ViewTransition
              name={`activity-${slug}`}
              share="morph"
              default="none"
            >
              <h1 className="text-[clamp(2.1rem,1.2rem+3vw,3.6rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance">
                {activity.name}
              </h1>
            </ViewTransition>
            <p className="text-muted-foreground inline-flex items-start gap-2 text-[15px]">
              <MapPin className="mt-1 size-4 shrink-0" aria-hidden />
              {activity.location}
            </p>
          </div>
          {cover && (
            <figure className="pop relative lg:-mr-[max(0px,calc((100vw-1200px)/2))]">
              <img
                src={cover.src}
                srcSet={photoSrcSet(cover) || undefined}
                sizes="(min-width: 1024px) 55vw, 92vw"
                width={cover.width}
                height={cover.height}
                alt={`${activity.name}, cover photo`}
                fetchPriority="high"
                decoding="async"
                className="aspect-[4/3] w-full rounded-[28px] object-cover shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),var(--e-3)] lg:rounded-r-none"
                style={
                  cover.blur
                    ? {
                        backgroundImage: `url(${cover.blur})`,
                        backgroundSize: "cover",
                      }
                    : undefined
                }
              />
              {photos.length > 1 && (
                <a
                  href="#photos-heading"
                  className="glass press absolute bottom-4 left-4 inline-flex h-9 items-center rounded-full px-3.5 font-mono text-xs"
                >
                  {photos.length} photos
                </a>
              )}
            </figure>
          )}
        </header>
      </div>

      <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.42fr)]">
        <div className="max-w-[68ch] text-base">
          <ActivityBody activity={activity} large />
        </div>
        {activity.links.length > 0 && (
          <aside className="flex flex-col gap-3 lg:pt-1">
            <h2 className="text-sm font-medium">Links</h2>
            <ActivityLinks links={activity.links} />
          </aside>
        )}
      </section>

      {photos.length > 0 && (
        <section
          aria-labelledby="photos-heading"
          className="flex scroll-mt-24 flex-col gap-6"
        >
          <div className="section-heading">
            <h2 id="photos-heading" className="section-title">
              photos
            </h2>
            <span className="mono-label">
              {photos.length} {photos.length === 1 ? "photo" : "photos"}
            </span>
          </div>
          <PhotoGrid photos={photos} alt={activity.name} />
        </section>
      )}

      <nav aria-label="More activities" className="grid gap-3 sm:grid-cols-2">
        {[
          {
            item: newer,
            photo: newerCover,
            label: "Newer",
            Icon: ArrowLeft,
            end: false,
          },
          {
            item: older,
            photo: olderCover,
            label: "Older",
            Icon: ArrowRight,
            end: true,
          },
        ].map(({ item, photo, label, Icon, end }) =>
          item ? (
            <Link
              key={label}
              href={activityHref(item.slug)}
              className={`record-surface press group flex items-center gap-4 rounded-[20px] p-3 transition-shadow hover:shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.14),var(--e-2)] ${end ? "sm:flex-row-reverse sm:text-right" : ""}`}
            >
              {photo && (
                <img
                  src={photo.src}
                  srcSet={photoSrcSet(photo) || undefined}
                  sizes="96px"
                  alt=""
                  loading="lazy"
                  className="size-20 shrink-0 rounded-[14px] object-cover"
                />
              )}
              <span className="flex min-w-0 flex-col gap-1">
                <span
                  className={`text-muted-foreground inline-flex items-center gap-1.5 text-xs font-medium ${end ? "sm:justify-end" : ""}`}
                >
                  {!end && <Icon className="size-3.5" aria-hidden />}
                  {label}
                  {end && <Icon className="size-3.5" aria-hidden />}
                </span>
                <span className="line-clamp-2 font-medium transition-colors group-hover:text-[hsl(var(--accent-ink))]">
                  {item.name}
                </span>
              </span>
            </Link>
          ) : (
            <span key={label} className="hidden sm:block" />
          ),
        )}
        <Link
          href={`/activities#${slug}`}
          className="link-ink inline-flex h-10 items-center gap-1.5 text-sm font-medium sm:col-span-2 sm:justify-self-center"
        >
          <ListFilter className="size-4" aria-hidden />
          See it in the timeline
        </Link>
      </nav>
    </article>
  );
}
