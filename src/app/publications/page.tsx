import PaperCollage, {
  type CollageScene,
} from "@/components/collage/PaperCollage";
import PublicationsWithSearch from "@/components/PublicationsWithSearch";
import { getPublications } from "@/lib/content";
import { getPhoto } from "@/lib/photos";
import { toPublicationListItem } from "@/lib/publication-items";
import { jsonLdProps, publicationsSchema } from "@/lib/structured-data";

const W = "/publications/wheat-phenology";

const paperScenes: CollageScene[] = [
  {
    id: "field",
    title: "Start in the field",
    body: "A PhenoCam on a mast over the wheat at KVK Dhanauri, visible and infrared frames every day, and field notes on the crop's stages to check them against.",
    paper: "#d6ecdf",
    pieces: [
      {
        kind: "strip",
        text: "start in the field",
        size: "lg",
        x: 48,
        y: 9,
        rotate: -2,
        m: { x: 5, y: 4, rotate: -2 },
      },
      {
        kind: "sticker",
        photo: getPhoto("/PhenoCam_Installation_KVK/1.webp"),
        alt: "Wheat at KVK Dhanauri with the camera tower at the field's edge",
        tape: "top",
        x: 6,
        y: 12,
        w: 42,
        rotate: -2,
        m: { x: 5, y: 16, w: 74, rotate: -2 },
      },
      {
        kind: "cutout",
        src: "/img/3d/phenocam.webp",
        alt: "",
        x: 60,
        y: 30,
        w: 20,
        rotate: 0,
        m: { x: 62, y: 52, w: 32 },
      },
      {
        kind: "strip",
        text: "visible + infrared frames",
        size: "sm",
        x: 50,
        y: 76,
        rotate: 1.5,
        m: { x: 6, y: 74, rotate: 1.5 },
      },
    ],
  },
  {
    id: "orbit",
    title: "Compare with orbit",
    body: "The same fields as Sentinel-2 and PlanetScope see them, so the season's dates from space can be checked against the camera and the field.",
    paper: "#d9e5f3",
    pieces: [
      {
        kind: "cutout",
        src: "/img/3d/satellite.webp",
        alt: "",
        x: 8,
        y: 8,
        w: 30,
        rotate: -8,
        m: { x: 8, y: 8, w: 52, rotate: -8 },
      },
      {
        kind: "sticker",
        photo: getPhoto(`${W}/graphical-abstract.webp`),
        alt: "The paper's graphical abstract",
        aspect: 1,
        tape: "corner",
        x: 46,
        y: 12,
        w: 34,
        rotate: 3,
        m: { x: 36, y: 40, w: 58, rotate: 3 },
      },
      {
        kind: "strip",
        text: "compare with orbit",
        size: "lg",
        x: 10,
        y: 70,
        rotate: 1.5,
        m: { x: 5, y: 86, rotate: 1.5 },
      },
      {
        kind: "strip",
        text: "Sentinel-2, PlanetScope",
        size: "sm",
        x: 12,
        y: 54,
        rotate: -2,
        m: { x: 6, y: 36, rotate: -2 },
      },
    ],
  },
  {
    id: "paper",
    title: "Write it up",
    body: "The comparison became a paper in Ecological Informatics in 2026, one of the papers listed below.",
    paper: "#f2e2d6",
    pieces: [
      {
        kind: "sticker",
        photo: getPhoto(`${W}/front-page.webp`),
        alt: "The first page of the paper in Ecological Informatics",
        aspect: 3 / 4,
        tape: "top",
        x: 10,
        y: 8,
        w: 30,
        rotate: -3,
        m: { x: 8, y: 6, w: 54, rotate: -3 },
      },
      {
        kind: "strip",
        text: "write it up",
        size: "lg",
        x: 48,
        y: 22,
        rotate: 2,
        m: { x: 40, y: 64, rotate: 2 },
      },
      {
        kind: "strip",
        text: "Ecological Informatics, 2026",
        size: "md",
        x: 46,
        y: 46,
        rotate: -1.5,
        m: { x: 5, y: 80, rotate: -1.5 },
      },
      {
        kind: "doodle",
        shape: "underline",
        x: 47,
        y: 58,
        w: 34,
        rotate: -1.5,
        m: { x: 5, y: 88, w: 70 },
      },
    ],
  },
];

export default function PublicationsPage() {
  const publications = getPublications();
  const published = publications.filter(
    (publication) => publication.status === "Published",
  ).length;

  return (
    <article className="page-shell">
      <script {...jsonLdProps(publicationsSchema(publications))} />
      <header className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="page-heading">
          <h1 className="title">my publications.</h1>
          <p className="page-lede">
            Journal papers, conference papers, a book chapter and manuscripts in
            progress, on PhenoCams, crop phenology, UAV mapping and satellite
            remote sensing.
          </p>
        </div>
        <dl className="flex flex-wrap gap-x-8 gap-y-4 font-mono text-sm">
          <div>
            <dt className="text-muted-foreground">Listed</dt>
            <dd className="text-2xl font-medium tabular-nums">
              {publications.length}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Published</dt>
            <dd className="text-2xl font-medium tabular-nums">{published}</dd>
          </div>
        </dl>
      </header>

      <div className="py-6 sm:py-12">
        <PaperCollage
          id="paper"
          heading="from a field to a paper"
          intro="How the wheat phenology paper came together."
          scenes={paperScenes}
        />
      </div>

      <PublicationsWithSearch
        publications={publications.map(toPublicationListItem)}
      />
    </article>
  );
}
