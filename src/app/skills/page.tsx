import IsoStation from "@/components/skills/IsoStation";
import StationScrub from "@/components/skills/StationScrub";
import SkillsExplorer, {
  type SkillCategoryView,
} from "@/components/SkillsExplorer";
import { getAllTools, getSkills } from "@/lib/content";
import { getPhotos } from "@/lib/photos";

export default function SkillsPage() {
  const categories: SkillCategoryView[] = getSkills().map((category) => ({
    ...category,
    photos: getPhotos(category.images ?? []),
    subcategories: category.subcategories.map((subcategory) => ({
      ...subcategory,
      tools: subcategory.tools.map((tool) => ({
        ...tool,
        photos: getPhotos(tool.popupImages ?? [], 0),
      })),
    })),
  }));
  const toolCount = getAllTools().length;

  return (
    <article className="page-shell relative">
      <header className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="page-heading">
          <h1 className="title">my skills.</h1>
          <p className="page-lede">
            The field instruments I have carried, set up and flown, and the
            software I use to turn what they record into maps, time series and
            papers.
          </p>
        </div>
        <dl className="flex flex-wrap gap-x-8 gap-y-4 font-mono text-sm">
          <div>
            <dt className="text-muted-foreground">Tools</dt>
            <dd className="text-2xl font-medium tabular-nums">{toolCount}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Groups</dt>
            <dd className="text-2xl font-medium tabular-nums">
              {categories.reduce(
                (total, category) => total + category.subcategories.length,
                0,
              )}
            </dd>
          </div>
        </dl>
      </header>

      <StationScrub />

      <section
        aria-labelledby="flow-heading"
        className="flex flex-col gap-8 py-10 sm:py-16"
      >
        <div className="flex flex-col gap-3">
          <h2 id="flow-heading" className="section-title">
            from the field to a map
          </h2>
          <p className="text-muted-foreground max-w-[56ch]">
            How the instruments and the software fit together, drawn live.
          </p>
        </div>
        <IsoStation />
      </section>

      <section
        aria-labelledby="explorer-heading"
        className="flex flex-col gap-8"
      >
        <h2 id="explorer-heading" className="sr-only">
          Every tool
        </h2>
        <SkillsExplorer categories={categories} />
      </section>
    </article>
  );
}
