import type { Metadata } from "next";
import { getActivityListItems } from "@/components/Activities";
import PlacesGlobe, { type PlaceMoment } from "@/components/globe/PlacesGlobe";
import HeroActions from "@/components/home/HeroActions";
import HeroPortraits from "@/components/home/HeroPortraits";
import KasiDemo from "@/components/home/KasiDemo";
import PublicationsShowcase from "@/components/home/PublicationsShowcase";
import RecentActivities from "@/components/home/RecentActivities";
import ToolsBento from "@/components/home/ToolsBento";
import ContourBand from "@/components/fx/ContourBand";
import Path from "@/components/Path";
import SectionLink from "@/components/SectionLink";
import Socials from "@/components/Socials";
import homeContent from "@/data/home.json";
import { getCareer, getEducation } from "@/lib/content";
import { buildGlobeData, type GlobeData } from "@/lib/globe-data";
import { getPhoto, getPhotos } from "@/lib/photos";
import { jsonLdProps, profilePageSchema } from "@/lib/structured-data";
import { Fragment } from "react";

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

/** "Jul 2026" -> a sortable number. */
function monthValue(value: string) {
  const [month, year] = value.split(" ");
  return Number(year) * 12 + Math.max(0, MONTHS.indexOf(month));
}

/** "Project Fellow (post-doc) at IIT Roorkee and Co-Director at Bhoomicam". */
function CurrentRoles() {
  const roles = getCareer()
    .flatMap((org) =>
      org.positions
        .filter((position) => position.end === "Present")
        .map((position) => ({
          title: position.title,
          org: org.shortName,
          start: monthValue(position.start),
        })),
    )
    .sort((a, b) => b.start - a.start);
  return roles.map((role, index) => (
    <Fragment key={`${role.title}-${role.org}`}>
      {index > 0 && (index === roles.length - 1 ? " and " : ", ")}
      <span className="whitespace-nowrap">{role.title}</span> at {role.org}
    </Fragment>
  ));
}

function latestDegree() {
  const [school] = getEducation();
  const degree = school?.positions[0];
  if (!degree) return "";
  return `${degree.title}, ${school.shortName}${
    degree.end && degree.end !== "Present" ? ` (${degree.end.slice(-4)})` : ""
  }`;
}

/**
 * The globe tours only the cities with an activity to show, each with the
 * cover photos of what happened there.
 */
function placesTour(): { data: GlobeData; moments: Record<string, PlaceMoment[]> } {
  const globe = buildGlobeData();
  const bySlug = new Map(
    getActivityListItems().map((activity) => [activity.slug, activity]),
  );
  const moments: Record<string, PlaceMoment[]> = {};
  for (const stop of globe.stops) {
    const seen = new Set<string>();
    const list: PlaceMoment[] = [];
    for (const item of stop.items) {
      if (item.category !== "activity") continue;
      const slug = item.href.split("/").pop() ?? "";
      const activity = bySlug.get(slug);
      if (!activity?.photos.length || seen.has(slug)) continue;
      seen.add(slug);
      list.push({
        href: item.href,
        title: activity.name,
        when: item.when,
        photo: getPhoto(activity.photos[0].src, false),
      });
    }
    if (list.length) moments[stop.id] = list;
  }
  return {
    data: { ...globe, stops: globe.stops.filter((stop) => moments[stop.id]) },
    moments,
  };
}

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const { introduction, portraits } = homeContent;
  const places = placesTour();

  return (
    <article className="flex w-full flex-col pb-10">
      <script {...jsonLdProps(profilePageSchema)} />

      {/* ------------------------------------------------------------ hero */}
      <section
        aria-labelledby="hero-heading"
        className="grid items-center gap-12 pt-10 pb-16 sm:pt-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-8 lg:pt-10 lg:pb-14"
      >
        <div className="flex flex-col items-start gap-7">
          <h1 id="hero-heading" className="display">
            {introduction.greeting}
            <span
              aria-hidden
              className="ml-3 inline-block origin-[70%_80%] text-[0.72em] motion-safe:hover:animate-[wave_1.3s_ease-in-out]"
            >
              👋
            </span>
          </h1>
          <p className="max-w-[32ch] text-lg leading-snug font-medium tracking-[-0.01em] sm:text-xl">
            {introduction.lede}
          </p>
          <div className="flex flex-col gap-2.5">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-lg font-semibold tracking-[-0.015em]">
                {introduction.name}
              </span>
              <span className="chip chip-accent">{introduction.role}</span>
            </p>
            <p className="text-muted-foreground max-w-[56ch] text-base leading-relaxed">
              <CurrentRoles />. {latestDegree()}.
            </p>
          </div>
          <HeroActions />
          <Socials />
        </div>

        <HeroPortraits
          photos={getPhotos(portraits)}
          name={introduction.name}
        />
      </section>

      <ContourBand seed={1} />
      {/* ------------------------------------------- experience, education */}
      <section
        id="experience"
        aria-labelledby="path-heading"
        className="scroll-mt-24 py-12 sm:py-16"
      >
        <Path />
      </section>

      {/* ---------------------------------------------------- publications */}
      <ContourBand seed={3} />
      <section
        aria-labelledby="papers-heading"
        className="flex flex-col gap-10 py-10 sm:py-14"
      >
        <div className="section-heading">
          <h2 id="papers-heading" className="section-title">
            recent publications
          </h2>
          <SectionLink href="/publications">All publications</SectionLink>
        </div>
        <PublicationsShowcase />
      </section>

      {/* ------------------------------------------------------- activities */}
      <section
        aria-labelledby="activities-heading"
        className="flex flex-col gap-10 py-10 sm:py-14"
      >
        <div className="section-heading">
          <h2 id="activities-heading" className="section-title">
            recent activities
          </h2>
          <SectionLink href="/activities">All activities</SectionLink>
        </div>
        <RecentActivities />
      </section>

      {/* ------------------------------------------------------------ tools */}
      <ContourBand seed={5} />
      <section
        aria-labelledby="tools-heading"
        className="flex flex-col gap-10 py-10 sm:py-14"
      >
        <div className="section-heading">
          <h2 id="tools-heading" className="section-title">
            skills &amp; tools
          </h2>
          <SectionLink href="/skills">Every tool</SectionLink>
        </div>
        <ToolsBento />
      </section>

      {/* ------------------------------------------------------------- Kasi */}
      <section
        aria-labelledby="kasi-heading"
        className="flex flex-col gap-10 py-10 sm:py-14"
      >
        <h2 id="kasi-heading" className="section-title">
          ask kasi
        </h2>
        <KasiDemo />
      </section>

      {/* ------------------------------------------------------------ globe */}
      <ContourBand seed={7} />
      <section
        aria-labelledby="places-heading"
        className="flex flex-col gap-10 py-10 sm:py-14"
      >
        <div className="section-heading">
          <h2 id="places-heading" className="section-title">
            places along the way
          </h2>
          <SectionLink href="/contact#map">Full map</SectionLink>
        </div>
        <PlacesGlobe data={places.data} moments={places.moments} />
      </section>
    </article>
  );
}
