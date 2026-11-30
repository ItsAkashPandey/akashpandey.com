import IsoStation from "@/components/skills/IsoStation";
import SkillsExplorer, {
  type SkillCategoryView,
} from "@/components/SkillsExplorer";
import { getSkills } from "@/lib/content";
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

  return (
    <article className="page-shell relative gap-10">
      <header className="page-heading">
        <h1 className="title">my skills.</h1>
      </header>

      <section
        aria-labelledby="flow-heading"
        className="flex flex-col gap-8 py-10 sm:py-16"
      >
        <h2 id="flow-heading" className="section-title">
          from the field to a map
        </h2>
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
