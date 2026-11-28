import Icon3D, { type Icon3DName } from "@/components/fx/Icon3D";
import PlayOnceVideo from "@/components/fx/PlayOnceVideo";
import { getSkills } from "@/lib/content";
import { toolSlug } from "@/lib/content-utils";
import Link from "next/link";

type Tile = { subcategory: string; title: string; icon: Icon3DName };

const TILES: Tile[] = [
  {
    subcategory: "Ground Sensors",
    title: "Sensors on the ground",
    icon: "phenocam",
  },
  {
    subcategory: "Geospatial Analysis",
    title: "Satellites and GIS",
    icon: "satellite",
  },
  { subcategory: "Surveying", title: "Surveying", icon: "tripod" },
  { subcategory: "GPS", title: "GNSS receivers", icon: "globe" },
  { subcategory: "Programming", title: "Code and writing", icon: "papers" },
];

function ToolLinks({ tools }: { tools: { name: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {tools.map((tool) => (
        <li key={tool.name}>
          <Link
            href={`/skills#${toolSlug(tool.name)}`}
            className="chip press hover:bg-foreground/[0.09] text-foreground/85"
          >
            {tool.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * The tools as a bento: one large tile with the drone clip (it plays once
 * and holds), smaller tiles each anchored by one clay icon from the same
 * family. Every tool links to its entry on the skills page.
 */
export default function ToolsBento() {
  const subcategories = getSkills().flatMap(
    (category) => category.subcategories,
  );
  const find = (name: string) => subcategories.find((sub) => sub.name === name);
  const uav = find("UAVs");
  const photogrammetry = find("Photogrammetry");

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:grid-rows-[repeat(2,minmax(220px,auto))]">
      <article className="bg-card relative flex min-h-[420px] flex-col justify-end overflow-hidden rounded-[24px] shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),var(--e-1)] sm:col-span-2 lg:col-span-4 lg:row-span-2">
        <PlayOnceVideo
          src="/img/3d/drone-flight.webm"
          still="/img/3d/drone-flight-last.webp"
          label="A clay drone lifting off over rows of crop beside a camera mast and a weather station"
          className="absolute inset-0 dark:brightness-[0.78] dark:contrast-[1.05]"
        />
        <div className="glass relative m-3 flex flex-col gap-3 self-start rounded-[18px] p-4 sm:m-4 sm:max-w-[420px] sm:p-5">
          <h3 className="text-xl font-semibold tracking-[-0.02em]">
            Drones over the field
          </h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Mapping flights for crop and plantation surveys, processed into
            orthomosaics and point clouds.
          </p>
          {uav && (
            <ToolLinks
              tools={[...uav.tools, ...(photogrammetry?.tools ?? [])]}
            />
          )}
        </div>
      </article>

      {TILES.map((tile) => {
        const sub = find(tile.subcategory);
        if (!sub) return null;
        return (
          <article
            key={tile.subcategory}
            className="bg-card relative flex flex-col gap-4 overflow-hidden rounded-[24px] p-5 shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.1),var(--e-1)] lg:col-span-2"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="pt-1 text-lg font-semibold tracking-[-0.02em]">
                {tile.title}
              </h3>
              <Icon3D name={tile.icon} size={76} className="-mt-2 -mr-1" />
            </div>
            <ToolLinks tools={sub.tools} />
          </article>
        );
      })}
    </div>
  );
}
