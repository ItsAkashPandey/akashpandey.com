"use client";

/* eslint-disable @next/next/no-img-element -- the 3D renders are pre-sized */
import ImageLightbox from "@/components/ImageLightbox";
import SkillLogoTile from "@/components/SkillLogoTile";
import SwipeCards from "@/components/SwipeCards";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { toolSlug } from "@/lib/content-utils";
import type { Photo } from "@/lib/photo";
import type { SkillCategory, SkillTool } from "@/lib/schemas";
import { GalleryHorizontalEnd } from "lucide-react";
import { useEffect, useState } from "react";

export type SkillToolView = SkillTool & { photos: Photo[] };
export type SkillCategoryView = Omit<SkillCategory, "subcategories"> & {
  photos: Photo[];
  subcategories: { name: string; tools: SkillToolView[] }[];
};

/**
 * Each tab shows its own family: instruments are clay objects, software is
 * a brand-coloured tile. The group headings under them stay typographic, so
 * no icon repeats the one on the first tool below it.
 */
const TAB_ART: Record<string, string[]> = {
  "instrument handling": [
    "/skills/3d/ideaforge.webp",
    "/skills/3d/phenocam.webp",
    "/skills/3d/ts.webp",
  ],
  software: [
    "/skills/3d/app-python.webp",
    "/skills/3d/app-qgis.webp",
    "/skills/3d/app-gee.webp",
  ],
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
            <h4 className="text-[15px] leading-5 font-semibold tracking-[-0.01em]">
              {tool.name}
            </h4>
            {tool.model && tool.model !== tool.name && (
              <p className="text-muted-foreground mt-0.5 font-mono text-xs">
                {tool.model}
              </p>
            )}
          </div>
          {hasPhotos && (
            <span className="chip text-muted-foreground group-hover/tool:text-foreground h-6 shrink-0 text-[11px] transition-colors">
              <GalleryHorizontalEnd className="size-3" aria-hidden />
              Photos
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
          className="press hover:bg-foreground/[0.035] focus-visible:outline-ring -mx-3 w-[calc(100%+1.5rem)] rounded-[16px] px-3 py-3 text-left transition-colors focus-visible:outline-2"
        >
          {body}
          <span className="sr-only">View photos</span>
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
          document.getElementById(slug)?.scrollIntoView({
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
        <TabsList className="mb-10 grid h-auto w-full grid-cols-2 gap-2 bg-transparent p-0 sm:w-fit sm:gap-3">
          {categories.map((category) => (
            <TabsTrigger
              key={category.id}
              value={String(category.id)}
              className="skill-tab press group relative flex h-auto min-w-0 flex-col items-start justify-start gap-3 rounded-[18px] p-3.5 text-left whitespace-normal sm:w-[264px] sm:flex-row sm:items-center sm:gap-4 sm:p-4"
            >
              <span className="flex shrink-0 -space-x-3" aria-hidden>
                {(TAB_ART[category.mainCategory] ?? TAB_ART.software).map(
                  (src, index) => (
                    <img
                      key={src}
                      src={src}
                      alt=""
                      width={44}
                      height={44}
                      loading="lazy"
                      decoding="async"
                      className="size-10 object-contain drop-shadow-[0_3px_4px_rgb(10_14_22/0.12)] transition-transform duration-300 ease-[var(--ease)] group-hover:-translate-y-0.5 sm:size-11"
                      style={{ zIndex: 3 - index }}
                    />
                  ),
                )}
              </span>
              <span className="headline text-[1.15rem] leading-tight sm:text-[1.3rem]">
                {categoryLabel(category.mainCategory)}
              </span>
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
                return (
                  <section
                    key={subcategory.name}
                    id={`group-${toolSlug(subcategory.name)}`}
                    className="min-w-0 scroll-mt-28 pt-6 shadow-[inset_0_0.5px_0_hsl(var(--foreground)/0.14)]"
                  >
                    <h3 className="headline mb-2 text-[1.45rem] leading-tight">
                      {subcategory.name}
                    </h3>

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
