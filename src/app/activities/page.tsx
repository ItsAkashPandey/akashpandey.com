import Activities from "@/components/Activities";
import PhotoWall, { type WallPhoto } from "@/components/activities/PhotoWall";
import PaperCollage, {
  type CollageScene,
} from "@/components/collage/PaperCollage";
import { getActivities } from "@/lib/content";
import { activityHref } from "@/lib/content-utils";
import { getPhoto } from "@/lib/photos";

const WALL: [
  folder: string,
  file: string,
  slug: string,
  label: string,
  alt: string,
][] = [
  [
    "Almora_Phenocam_Installation",
    "29",
    "almora-phenomet-2026",
    "Almora, 2026",
    "Climbing the camera tower at Sitlakhet, Almora",
  ],
  [
    "NTPC_Solapur",
    "2",
    "ntpc-plantation-health-2025",
    "Solapur, 2025",
    "A fixed-wing survey drone on the ground before a flight",
  ],
  [
    "Kashmir",
    "21",
    "kashmir-phenocam-sites-2025",
    "Kashmir, 2025",
    "A weather station in snow among pines in Kashmir",
  ],
  [
    "Jaisalmer",
    "17",
    "jaisalmer-soil-moisture-2025",
    "Jaisalmer, 2025",
    "Fixing a soil moisture station on its pole near Jaisalmer",
  ],
  [
    "Almora_Phenocam_Installation",
    "9",
    "almora-phenomet-2026",
    "Almora, 2026",
    "Forested hills around Almora under a clear sky",
  ],
  [
    "PhenoCam_Installation_KVK",
    "9",
    "phenocam-installation-kvk-2023",
    "KVK Dhanauri, 2023",
    "PhenoCam and sensor boxes on a lattice mast",
  ],
  [
    "NTPC_Solapur",
    "16",
    "ntpc-plantation-health-2025",
    "Solapur, 2025",
    "The survey drone in flight over a playing field",
  ],
  [
    "Jaisalmer",
    "0",
    "jaisalmer-soil-moisture-2025",
    "Jaisalmer, 2025",
    "Talking through a site in a green field near Jaisalmer",
  ],
  [
    "Kashmir",
    "1",
    "kashmir-phenocam-sites-2025",
    "Kashmir, 2025",
    "A field station mast above snow and conifers",
  ],
  [
    "Almora_Phenocam_Installation",
    "23",
    "almora-phenomet-2026",
    "Almora, 2026",
    "An early Rhododendron flower held up against the valley",
  ],
  [
    "PhenoCam_Installation_KVK",
    "1",
    "phenocam-installation-kvk-2023",
    "KVK Dhanauri, 2023",
    "Standing by the camera tower at the edge of a green field",
  ],
  [
    "NTPC_Solapur",
    "18",
    "ntpc-plantation-health-2025",
    "Solapur, 2025",
    "The team behind the drone on a concrete strip before take-off",
  ],
];

const A = "/Almora_Phenocam_Installation";

const stationScenes: CollageScene[] = [
  {
    id: "site",
    title: "Pick a site",
    body: "On 30 and 31 January 2026 we visited Sitlakhet, Almora, to choose a site in pine and oak forest.",
    paper: "#d6ecdf",
    pieces: [
      {
        kind: "strip",
        text: "pick a site",
        size: "lg",
        x: 52,
        y: 8,
        rotate: -2,
        m: { x: 6, y: 4, rotate: -2 },
      },
      {
        kind: "sticker",
        photo: getPhoto(`${A}/2.webp`),
        alt: "The view from the site with Rhododendron, pine and oak marked on the canopy",
        tape: "top",
        x: 6,
        y: 10,
        w: 46,
        rotate: -2.5,
        m: { x: 5, y: 15, w: 80, rotate: -2.5 },
      },
      {
        kind: "sticker",
        photo: getPhoto(`${A}/9.webp`),
        alt: "Forested hills around Almora",
        tape: "corner",
        x: 56,
        y: 34,
        w: 36,
        rotate: 3,
        m: { x: 30, y: 56, w: 64, rotate: 3 },
      },
      {
        kind: "strip",
        text: "pine and oak, 30–31 Jan",
        size: "sm",
        x: 14,
        y: 82,
        rotate: 1,
        m: { x: 6, y: 88, rotate: 1 },
      },
    ],
  },
  {
    id: "mast",
    title: "Raise the mast",
    body: "From 14 to 22 February we installed a CCFC PhenoCam on the tower with meteorological sensors for PAR, wind, soil moisture, relative humidity, temperature and precipitation.",
    paper: "#d9e5f3",
    pieces: [
      {
        kind: "sticker",
        photo: getPhoto(`${A}/29.webp`),
        alt: "Climbing the lattice tower to mount the camera",
        aspect: 3 / 4,
        tape: "top",
        x: 8,
        y: 10,
        w: 26,
        rotate: -3,
        m: { x: 6, y: 12, w: 46, rotate: -3 },
      },
      {
        kind: "sticker",
        photo: getPhoto(`${A}/31.webp`),
        alt: "The finished tower with the camera and sensors at the top",
        aspect: 3 / 4,
        tape: "corner",
        x: 38,
        y: 20,
        w: 24,
        rotate: 2.5,
        m: { x: 48, y: 30, w: 44, rotate: 2.5 },
      },
      {
        kind: "strip",
        text: "raise the mast",
        size: "lg",
        x: 60,
        y: 12,
        rotate: 2,
        m: { x: 8, y: 2, rotate: -1 },
      },
      {
        kind: "note",
        text: "PAR, wind, soil moisture,\nhumidity, temperature, rain",
        x: 66,
        y: 46,
        rotate: -2,
        m: { x: 8, y: 74, rotate: -2 },
      },
      {
        kind: "doodle",
        shape: "underline",
        x: 66,
        y: 62,
        w: 26,
        rotate: -2,
        m: { x: 8, y: 86, w: 60 },
      },
    ],
  },
  {
    id: "frames",
    title: "First frames",
    body: "The camera records the canopy in visible and near-infrared light. We had seen a Rhododendron flowering early, in February instead of April or May, so we included the tree in the camera's view.",
    paper: "#f2e2d6",
    pieces: [
      {
        kind: "sticker",
        photo: getPhoto(`${A}/3.webp`),
        alt: "The first visible-light frame of the canopy",
        tape: "top",
        x: 5,
        y: 12,
        w: 38,
        rotate: -2,
        m: { x: 5, y: 10, w: 62, rotate: -2 },
      },
      {
        kind: "sticker",
        photo: getPhoto(`${A}/4.webp`),
        alt: "The same view in near-infrared",
        x: 30,
        y: 42,
        w: 34,
        rotate: 2,
        m: { x: 30, y: 38, w: 62, rotate: 2 },
      },
      {
        kind: "sticker",
        photo: getPhoto(`${A}/23.webp`),
        alt: "A Rhododendron flower held up in February",
        aspect: 1,
        tape: "corner",
        x: 70,
        y: 14,
        w: 22,
        rotate: 4,
        m: { x: 62, y: 70, w: 32, rotate: 4 },
      },
      {
        kind: "strip",
        text: "first frames",
        size: "lg",
        x: 66,
        y: 66,
        rotate: -2,
        m: { x: 6, y: 74, rotate: -2 },
      },
      {
        kind: "doodle",
        shape: "loop",
        x: 66,
        y: 8,
        w: 30,
        rotate: 4,
        m: { x: 58, y: 64, w: 40, rotate: 4 },
      },
    ],
  },
];

export default async function ActivitiesPage() {
  const activities = getActivities();
  const academic = activities.filter(
    (activity) => activity.category === "academic",
  ).length;
  const fieldwork = activities.filter(
    (activity) => activity.kind === "fieldwork",
  ).length;
  const wall: WallPhoto[] = WALL.map(([folder, file, slug, label, alt]) => ({
    photo: getPhoto(`/${folder}/${file}.webp`),
    href: activityHref(slug),
    label,
    alt,
  }));

  return (
    <article className="page-shell">
      <header className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="page-heading">
          <h1 className="title">my activities.</h1>
          <p className="page-lede">
            Fieldwork, research talks, workshops and startup milestones, with
            the photos from each and the people I did them with.
          </p>
        </div>
        <dl className="flex flex-wrap gap-x-8 gap-y-4 font-mono text-sm">
          <div>
            <dt className="text-muted-foreground">Activities</dt>
            <dd className="text-2xl font-medium tabular-nums">
              {activities.length}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Academic</dt>
            <dd className="text-2xl font-medium tabular-nums">{academic}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Startup</dt>
            <dd className="text-2xl font-medium tabular-nums">
              {activities.length - academic}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Fieldwork</dt>
            <dd className="text-2xl font-medium tabular-nums">{fieldwork}</dd>
          </div>
        </dl>
      </header>

      <PhotoWall photos={wall} />

      <div className="py-10 sm:py-16">
        <PaperCollage
          id="station"
          heading="putting up a station"
          intro="The Almora PhenoMet station, from site visit to first frames."
          scenes={stationScenes}
        />
      </div>

      <section
        aria-labelledby="timeline-heading"
        className="flex flex-col gap-8"
      >
        <h2 id="timeline-heading" className="section-title">
          every activity
        </h2>
        <Activities />
      </section>
    </article>
  );
}
