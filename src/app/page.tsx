import { getActivityListItems } from "@/components/Activities";
import PaperCollage, {
  type CollageScene,
} from "@/components/collage/PaperCollage";
import Experience from "@/components/Experience";
import PlacesGlobe from "@/components/globe/PlacesGlobe";
import ActivityReel from "@/components/home/ActivityReel";
import BandStack from "@/components/home/BandStack";
import HeroActions from "@/components/home/HeroActions";
import KasiDemo from "@/components/home/KasiDemo";
import PublicationsShowcase from "@/components/home/PublicationsShowcase";
import ToolsBento from "@/components/home/ToolsBento";
import SectionLink from "@/components/SectionLink";
import Socials from "@/components/Socials";
import homeContent from "@/data/home.json";
import { getCareer, getEducation } from "@/lib/content";
import { activityHref, formatActivityDate } from "@/lib/content-utils";
import { buildGlobeData } from "@/lib/globe-data";
import { getPhoto } from "@/lib/photos";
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

const ALMORA = "/Almora_Phenocam_Installation";
const KVK = "/PhenoCam_Installation_KVK";

const seasonScenes: CollageScene[] = [
  {
    id: "mast",
    title: "A camera on a mast",
    body: "A PhenoCam photographs the same patch of crop or forest through the day, every day of the season. At KVK Dhanauri it sits about 6.5 m up, facing north to keep direct sun out of the frame.",
    paper: "#d6ecdf",
    pieces: [
      {
        kind: "strip",
        text: "a camera on a mast",
        size: "lg",
        x: 40,
        y: 7,
        rotate: -2,
        m: { x: 5, y: 4, rotate: -2 },
      },
      {
        kind: "sticker",
        photo: getPhoto(`${KVK}/9.webp`),
        alt: "PhenoCam and sensor boxes on a lattice mast against the sky",
        aspect: 4 / 5,
        tape: "top",
        x: 7,
        y: 12,
        w: 29,
        rotate: -3,
        m: { x: 5, y: 17, w: 48, rotate: -3 },
      },
      {
        kind: "sticker",
        photo: getPhoto(`${KVK}/1.webp`),
        alt: "A wheat field at KVK Dhanauri with the camera tower at its edge",
        tape: "corner",
        x: 44,
        y: 27,
        w: 43,
        rotate: 2.5,
        m: { x: 30, y: 50, w: 64, rotate: 2.5 },
      },
      {
        kind: "strip",
        text: "6.5 m up, facing north",
        size: "sm",
        x: 52,
        y: 80,
        rotate: 1.5,
        m: { x: 26, y: 88, rotate: 1.5 },
      },
      {
        kind: "doodle",
        shape: "arrow",
        x: 32,
        y: 56,
        w: 13,
        rotate: 8,
        m: { x: 54, y: 30, w: 26, rotate: 40 },
      },
    ],
  },
  {
    id: "number",
    title: "Every frame, one number",
    body: "Each photo is reduced to how green the canopy in it is, so a season of pictures becomes a long column of greenness values, one per frame.",
    paper: "#d9e5f3",
    pieces: [
      {
        kind: "sticker",
        photo: getPhoto(`${ALMORA}/3.webp`),
        alt: "A PhenoCam frame of pine and oak canopy at Sitlakhet, Almora",
        tape: "top",
        x: 6,
        y: 13,
        w: 42,
        rotate: -2,
        m: { x: 5, y: 8, w: 72, rotate: -2 },
      },
      {
        kind: "doodle",
        shape: "arrow",
        x: 46,
        y: 30,
        w: 12,
        rotate: 4,
        m: { x: 58, y: 44, w: 24, rotate: 70 },
      },
      {
        kind: "dots",
        count: 30,
        text: "one value per photo",
        x: 59,
        y: 16,
        w: 32,
        rotate: 2,
        m: { x: 36, y: 41, w: 54, rotate: 2 },
      },
      {
        kind: "strip",
        text: "every frame, one number",
        size: "lg",
        x: 22,
        y: 74,
        rotate: -1.5,
        m: { x: 4, y: 88, rotate: -1.5 },
      },
    ],
  },
  {
    id: "curve",
    title: "A season, one curve",
    body: "Plotted across the season, the values trace green-up, peak and senescence. My wheat paper compares those dates with the ones Sentinel-2 and PlanetScope give for the same fields.",
    paper: "#f2e2d6",
    pieces: [
      {
        kind: "curve",
        x: 6,
        y: 16,
        w: 56,
        rotate: -1,
        m: { x: 4, y: 14, w: 92, rotate: -1 },
      },
      {
        kind: "sticker",
        photo: getPhoto(
          "/publications/wheat-phenology/graphical-abstract.webp",
        ),
        alt: "Graphical abstract of the wheat phenology paper",
        aspect: 1,
        tape: "corner",
        x: 66,
        y: 9,
        w: 27,
        rotate: 4,
        m: { x: 52, y: 52, w: 42, rotate: 4 },
      },
      {
        kind: "strip",
        text: "a season, one curve",
        size: "lg",
        x: 8,
        y: 75,
        rotate: 1,
        m: { x: 4, y: 88, rotate: 1 },
      },
      {
        kind: "strip",
        text: "vs Sentinel-2 and PlanetScope",
        size: "sm",
        x: 52,
        y: 64,
        rotate: -2,
        m: { x: 4, y: 60, rotate: -2 },
      },
      {
        kind: "doodle",
        shape: "loop",
        x: 25,
        y: 4,
        w: 16,
        rotate: -6,
        m: { x: 30, y: 6, w: 30, rotate: -6 },
      },
    ],
  },
];

export default function Home() {
  const { introduction, portraits } = homeContent;
  const reel = getActivityListItems()
    .filter((activity) => activity.photos.length > 0)
    .slice(0, 9)
    .map((activity) => ({
      slug: activity.slug,
      name: activity.name,
      date: activity.date,
      dateLabel: formatActivityDate(activity.date, {
        month: "short",
        year: "numeric",
      }),
      location: activity.location,
      photo: getPhoto(activity.photos[0].src),
      fieldwork: activity.kind === "fieldwork",
    }));

  const bands = [
    {
      id: "visible",
      label: "Visible",
      note: "Visible light: pine and oak canopy, with an early-flowering Rhododendron kept in view.",
      photo: getPhoto(`${ALMORA}/3.webp`),
      alt: "PhenoCam frame of a pine and oak forest canopy in visible light",
    },
    {
      id: "nir",
      label: "Near-infrared",
      note: "Near-infrared: the same view through the camera's infrared channel.",
      photo: getPhoto(`${ALMORA}/4.webp`),
      alt: "The same canopy recorded in near-infrared",
    },
    {
      id: "false-colour",
      label: "False colour",
      note: "False colour: the same frame mapped onto a colour scale.",
      photo: getPhoto(`${ALMORA}/5.webp`),
      alt: "The same canopy as a false-colour image",
    },
  ];

  return (
    <article className="flex w-full flex-col pb-10">
      <script {...jsonLdProps(profilePageSchema)} />

      {/* ------------------------------------------------------------ hero */}
      <section
        aria-labelledby="hero-heading"
        className="grid items-center gap-10 pt-10 pb-16 sm:pt-14 lg:min-h-[calc(100svh-var(--header-h)-12px)] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-4 lg:pt-6 lg:pb-12"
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
          <p className="max-w-[30ch] text-xl leading-snug font-medium tracking-[-0.015em] sm:text-2xl">
            {introduction.lede}
          </p>
          <p className="text-muted-foreground max-w-[56ch] text-base leading-relaxed">
            <span className="text-foreground font-medium">
              {introduction.name}
            </span>
            , <CurrentRoles />. {latestDegree()}.
          </p>
          <HeroActions />
          <Socials />
        </div>

        <BandStack
          bands={bands}
          portrait={getPhoto(portraits[0])}
          href={activityHref("almora-phenomet-2026")}
          caption="PhenoCam at Sitlakhet, Almora, February 2026"
        />
      </section>

      {/* ----------------------------------------------------- the path */}
      <section
        id="experience"
        aria-labelledby="path-heading"
        className="grid scroll-mt-24 gap-8 py-16 sm:py-24 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-16"
      >
        <div className="flex flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
          <h2 id="path-heading" className="section-title">
            the path so far
          </h2>
          <p className="text-muted-foreground max-w-[40ch]">
            Where I have worked and studied, newest first. Each place has a pin
            on the map.
          </p>
        </div>
        <div className="min-w-0">
          <Experience />
        </div>
      </section>

      {/* ------------------------------------------------- collage explainer */}
      <div className="py-16 sm:py-24">
        <PaperCollage
          id="season"
          heading="how a season becomes a curve"
          intro="What my PhenoCam work does, in three cuts of paper."
          scenes={seasonScenes}
        />
      </div>

      {/* ---------------------------------------------------- publications */}
      <section
        aria-labelledby="papers-heading"
        className="flex flex-col gap-10 py-16 sm:py-24"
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
        aria-labelledby="reel-heading"
        className="flex flex-col gap-8 py-16 sm:py-24"
      >
        <div className="section-heading">
          <div className="flex flex-col gap-3">
            <h2 id="reel-heading" className="section-title">
              recent activities
            </h2>
            <p className="text-muted-foreground max-w-[48ch]">
              Field visits, talks and startup events, newest first.{" "}
              <SectionLink href="/activities" inline>
                See all of them
              </SectionLink>
            </p>
          </div>
        </div>
        <ActivityReel items={reel} />
      </section>

      {/* ------------------------------------------------------------ tools */}
      <section
        aria-labelledby="tools-heading"
        className="flex flex-col gap-10 py-16 sm:py-24"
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
        className="grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-14"
      >
        <div className="flex flex-col gap-4">
          <h2 id="kasi-heading" className="section-title">
            ask kasi
          </h2>
          <p className="text-muted-foreground max-w-[40ch]">
            {introduction.chatPrompt}. Kasi answers from the same papers,
            activities and tools you see on this site, and links you to them.
          </p>
        </div>
        <KasiDemo />
      </section>

      {/* ------------------------------------------------------------ globe */}
      <section
        aria-labelledby="places-heading"
        className="flex flex-col gap-8 py-16 sm:py-24"
      >
        <div className="section-heading">
          <h2 id="places-heading" className="section-title">
            places along the way
          </h2>
          <SectionLink href="/contact#map">Full map</SectionLink>
        </div>
        <PlacesGlobe data={buildGlobeData()} />
      </section>
    </article>
  );
}
