"use client";

import ImageLightbox from "@/components/ImageLightbox";
import {
  SectionSwitcherVisual,
  sectionSwitcherListClass,
  sectionSwitcherTriggerClass,
} from "@/components/SectionSwitcher";
import SkillLogoTile from "@/components/SkillLogoTile";
import SwipeCards from "@/components/SwipeCards";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { toolSlug } from "@/lib/content-utils";
import type { Photo } from "@/lib/photo";
import type { SkillCategory, SkillTool } from "@/lib/schemas";
import Icon3D, { type Icon3DName } from "@/components/fx/Icon3D";
import { cn } from "@/lib/utils";
import { Blocks, GalleryHorizontalEnd, RadioTower } from "lucide-react";
import { useEffect, useState } from "react";

export type SkillToolView = SkillTool & { photos: Photo[] };
export type SkillCategoryView = Omit<SkillCategory, "subcategories"> & {
  photos: Photo[];
  subcategories: { name: string; tools: SkillToolView[] }[];
};

/** Field instruments get the site's clay icons; software groups stay typographic. */
const subcategoryIcon: Record<string, Icon3DName> = {
  UAVs: "drone",
  "Ground Sensors": "phenocam",
  GPS: "globe",
  Surveying: "tripod",
};

function categoryLabel(value: string) {
  return value === "instrument handling" ? "Field instruments" : "Software";
}

function ToolCard({
  tool,
  onOpenPhotos,
}: {
  tool: SkillToolView;
  onOpenPhotos: (tool: SkillToolView) => void;
}) {
  const hasPhotos = tool.photos.length > 0;
  const body = (
    <div className="flex min-w-0 gap-3.5">
      <SkillLogoTile
        logo={tool.logo}
        name={tool.name}
        className="h-[74px] w-[86px] rounded-[12px]"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="text-[15px] leading-5 font-semibold tracking-[-0.01em]">{tool.name}</h4>
            {tool.model && tool.model !== tool.name && (
              <p className="text-muted-foreground mt-0.5 font-mono text-xs">
                {tool.model}
              </p>
            )}
          </div>
          {hasPhotos && (
            <span className="chip text-muted-foreground group-hover/tool:text-foreground h-6 shrink-0 text-[11px] transition-colors">
              <GalleryHorizontalEnd className="size-3" aria-hidden />
              {tool.photos.length} photos
            </span>
          )}
        </div>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
          {tool.experience}
        </p>
      </div>
    </div>
  );

  return (
    <article id={toolSlug(tool.name)} className="group/tool scroll-mt-24">
      {hasPhotos ? (
        <button
          type="button"
          onClick={() => onOpenPhotos(tool)}
          aria-label={`${tool.name}: view ${tool.photos.length} photos`}
          className="press -mx-3 w-[calc(100%+1.5rem)] rounded-[16px] px-3 py-3 text-left transition-colors hover:bg-foreground/[0.035] focus-visible:outline-2 focus-visible:outline-ring"
        >
          {body}
        </button>
      ) : (
        <div className="py-3">{body}</div>
      )}
    </article>
  );
}

export default function SkillsExplorer({
  categories,
}: {
  categories: SkillCategoryView[];
}) {
  const [activeId, setActiveId] = useState(String(categories[0]?.id ?? ""));
  const [lightbox, setLightbox] = useState<{
    tool: SkillToolView;
    index: number;
  } | null>(null);

  // /skills#pix4d-mapper opens the tab holding that tool and scrolls to it.
  useEffect(() => {
    const reveal = () => {
      const slug = decodeURIComponent(window.location.hash.slice(1));
      if (!slug) return;
      // A tool (#pix4d-mapper) or a whole group (#group-uavs).
      const category = categories.find((candidate) =>
        candidate.subcategories.some(
          (subcategory) =>
            `group-${toolSlug(subcategory.name)}` === slug ||
            subcategory.tools.some((tool) => toolSlug(tool.name) === slug),
        ),
      );
      if (!category) return;
      setActiveId(String(category.id));
      requestAnimationFrame(() =>
        requestAnimationFrame(() =>
          document
            .getElementById(slug)
            ?.scrollIntoView({
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
              block: slug.startsWith("group-") ? "start" : "center",
            }),
        ),
      );
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [categories]);

  return (
    <>
      <Tabs value={activeId} onValueChange={setActiveId}>
        <TabsList className={cn(sectionSwitcherListClass, "mb-8")}>
          {categories.map((category) => (
            <TabsTrigger
              key={category.id}
              value={String(category.id)}
              className={sectionSwitcherTriggerClass}
            >
              <SectionSwitcherVisual
                Icon={category.id === 1 ? RadioTower : Blocks}
                title={categoryLabel(category.mainCategory)}
                description={`${category.subcategories.length} groups`}
                count={category.subcategories.reduce(
                  (total, subcategory) => total + subcategory.tools.length,
                  0,
                )}
                tone="teal"
              />
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((category) => (
          <TabsContent
            key={category.id}
            value={String(category.id)}
            className="mt-0"
          >
            <section className="grid gap-6 pb-8 lg:grid-cols-[minmax(0,1fr)_264px] lg:items-center">
              <div className="min-w-0">
                <h2 className="section-title">
                  {categoryLabel(category.mainCategory).toLowerCase()}
                </h2>
                <p className="text-muted-foreground mt-3 max-w-[64ch] leading-relaxed">
                  {category.description}
                </p>
              </div>

              {category.photos.length ? (
                <div className="mx-auto w-fit lg:mx-0 lg:justify-self-end">
                  <SwipeCards
                    photos={category.photos}
                    alt={`${categoryLabel(category.mainCategory)} in the field`}
                    baselineWidth={4}
                    baselineHeight={3}
                  />
                </div>
              ) : null}
            </section>

            <div className="grid gap-x-10 gap-y-6 lg:grid-cols-2">
              {category.subcategories.map((subcategory) => {
                const icon = subcategoryIcon[subcategory.name];

                return (
                  <section
                    key={subcategory.name}
                    id={`group-${toolSlug(subcategory.name)}`}
                    className="min-w-0 scroll-mt-28 pt-6 shadow-[inset_0_0.5px_0_hsl(var(--foreground)/0.14)]"
                  >
                    <div className="mb-3 flex items-center gap-3">
                      {icon && <Icon3D name={icon} size={56} className="-my-2 -ml-1" />}
                      <div>
                        <h3 className="text-lg font-semibold tracking-[-0.02em]">
                          {subcategory.name}
                        </h3>
                        <p className="text-muted-foreground font-mono text-xs">
                          {subcategory.tools.length} tools
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-1">
                      {subcategory.tools.map((tool) => (
                        <ToolCard
                          key={tool.name}
                          tool={tool}
                          onOpenPhotos={(selected) =>
                            setLightbox({ tool: selected, index: 0 })
                          }
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {lightbox && (
        <ImageLightbox
          photos={lightbox.tool.photos}
          alt={`${lightbox.tool.name} in the field`}
          currentIndex={lightbox.index}
          onClose={() => setLightbox(null)}
          onNavigate={(index) => setLightbox({ ...lightbox, index })}
        />
      )}
    </>
  );
}
