"use client";

import {
  ChapterIcon,
  DraftIcon,
  PlateIcon,
  PodiumIcon,
  SeriesPageIcon,
  VolumeIcon,
} from "@/components/icons/FieldIcons";
import { HighlightText } from "@/components/HighlightedText";
import ImageLightbox from "@/components/ImageLightbox";
import StackedImageDeck, { DECK_SIZE } from "@/components/StackedImageDeck";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  publicationHref,
  publicationLink,
  publicationVenue,
} from "@/lib/content-utils";
import type { Photo } from "@/lib/photo";
import type { Publication } from "@/lib/schemas";
import {
  createSearchDocument,
  normalizeSearchText,
  scoreSearchDocument,
} from "@/lib/search";
import { useUrlFilters } from "@/lib/use-url-filters";
import { cn } from "@/lib/utils";
import ThinkingOrb from "./fx/ThinkingOrb";
import {
  CheckCircle2,
  Clock3,
  ExternalLink,
  Hourglass,
  RotateCcw,
  Search,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

export type PublicationMediaItem = {
  label: string;
  alt: string;
  photo: Photo;
  full: Photo;
};

export type PublicationListItem = Omit<Publication, "media"> & {
  media: PublicationMediaItem[];
};

type PublicationType = Publication["type"];
type SortOption = "newest" | "oldest" | "title";
type Filters = { query: string; year: string; type: string; sort: string };

const DEFAULT_FILTERS: Filters = {
  query: "",
  year: "all",
  type: "all",
  sort: "newest",
};
const FILTER_KEYS = { query: "q", year: "year", type: "type", sort: "sort" };

const TYPE_ORDER: PublicationType[] = [
  "Journal",
  "Conference",
  "Book Chapter",
  "Book",
  "Manuscript",
];

const typeStyles = {
  Journal: {
    label: "Journals",
    Icon: SeriesPageIcon,
    ink: "text-tone-green",
  },
  Conference: {
    label: "Conferences",
    Icon: PodiumIcon,
    ink: "text-tone-sky",
  },
  Book: {
    label: "Books",
    Icon: VolumeIcon,
    ink: "text-tone-teal",
  },
  "Book Chapter": {
    label: "Book chapters",
    Icon: ChapterIcon,
    ink: "text-tone-amber",
  },
  Manuscript: {
    label: "Manuscripts",
    Icon: DraftIcon,
    ink: "text-tone-violet",
  },
} satisfies Record<
  PublicationType,
  {
    label: string;
    Icon: typeof SeriesPageIcon;
    ink: string;
  }
>;

const statusStyles = {
  Published: { Icon: CheckCircle2, className: "text-tone-green" },
  Accepted: { Icon: CheckCircle2, className: "text-tone-teal" },
  "Under Review": { Icon: Clock3, className: "text-tone-sky" },
  "In Preparation": { Icon: Hourglass, className: "text-tone-amber" },
} satisfies Record<
  Publication["status"],
  { Icon: typeof CheckCircle2; className: string }
>;

export default function PublicationsWithSearch({
  publications,
}: {
  publications: PublicationListItem[];
}) {
  const years = useMemo(
    () =>
      Array.from(new Set(publications.map((pub) => pub.year))).sort(
        (a, b) => b - a,
      ),
    [publications],
  );

  const [filters, updateFilters, resetFilters] = useUrlFilters<Filters>(
    DEFAULT_FILTERS,
    FILTER_KEYS,
    (raw) => ({
      ...(raw.query ? { query: raw.query } : {}),
      ...(raw.year && years.includes(Number(raw.year))
        ? { year: raw.year }
        : {}),
      ...(raw.type && TYPE_ORDER.includes(raw.type as PublicationType)
        ? { type: raw.type }
        : {}),
      ...(raw.sort === "oldest" || raw.sort === "title"
        ? { sort: raw.sort }
        : {}),
    }),
  );
  const normalizedQuery = normalizeSearchText(filters.query);

  const publicationTypes = useMemo(() => {
    const available = new Set(publications.map((pub) => pub.type));
    return TYPE_ORDER.filter((type) => available.has(type));
  }, [publications]);

  const searchIndex = useMemo(
    () =>
      new Map(
        publications.map((pub) => [
          pub.id,
          createSearchDocument([
            { value: pub.title, weight: 6 },
            { value: pub.authors, weight: 3 },
            { value: publicationVenue(pub), weight: 3 },
            { value: pub.type, weight: 2 },
            { value: pub.status, weight: 2 },
            { value: pub.year },
          ]),
        ]),
      ),
    [publications],
  );

  const filtered = useMemo(() => {
    return publications
      .map((pub) => ({
        pub,
        score: scoreSearchDocument(
          searchIndex.get(pub.id) ?? [],
          normalizedQuery,
        ),
      }))
      .filter(({ pub, score }) => {
        if (normalizedQuery && score === 0) return false;
        if (filters.year !== "all" && pub.year !== Number(filters.year)) {
          return false;
        }
        return filters.type === "all" || pub.type === filters.type;
      })
      .sort((a, b) => {
        if (normalizedQuery && b.score !== a.score) return b.score - a.score;
        switch (filters.sort as SortOption) {
          case "oldest":
            return a.pub.year - b.pub.year || a.pub.id - b.pub.id;
          case "title":
            return a.pub.title.localeCompare(b.pub.title);
          default:
            return b.pub.year - a.pub.year || a.pub.id - b.pub.id;
        }
      })
      .map(({ pub }) => pub);
  }, [publications, normalizedQuery, searchIndex, filters]);

  const isFiltered =
    normalizedQuery !== "" ||
    filters.year !== "all" ||
    filters.type !== "all" ||
    filters.sort !== "newest";

  const formatOptions: (PublicationType | "all")[] = [
    "all",
    ...publicationTypes,
  ];

  return (
    <div className="grid min-w-0 gap-8 lg:grid-cols-[196px_minmax(0,1fr)] lg:items-start xl:gap-12">
      <div
        role="search"
        aria-label="Filter publications"
        className="flex flex-col gap-4 lg:sticky lg:top-24"
      >
        <p className="sr-only" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "publication" : "publications"} shown
        </p>
        <div className="relative min-w-0">
          <Label htmlFor="publication-search" className="sr-only">
            Search
          </Label>
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
            <Search className="text-muted-foreground size-3.5" aria-hidden />
          </span>
          <Input
            id="publication-search"
            type="search"
            placeholder="Search"
            value={filters.query}
            onChange={(event) => updateFilters({ query: event.target.value })}
            className="h-10 pl-9 text-sm"
          />
        </div>

        <fieldset>
          <legend className="sr-only">Format</legend>
          <div className="flex flex-wrap gap-1 lg:flex-col">
            {formatOptions.map((type) => {
              const label = type === "all" ? "All formats" : typeStyles[type].label;
              const selected = filters.type === type;
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateFilters({ type })}
                  className={cn(
                    "press h-9 rounded-[9px] px-3 text-left text-[13px] font-medium transition-[background-color,color,box-shadow]",
                    selected
                      ? "bg-card text-foreground shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.12),0_1px_2px_rgb(10_14_22/0.06)]"
                      : "text-muted-foreground hover:text-foreground hover:bg-foreground/[0.04]",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
          <div className="flex min-w-0 flex-col">
            <Label htmlFor="year-filter" className="sr-only">
              Year
            </Label>
            <Select
              value={filters.year}
              onValueChange={(year) => updateFilters({ year })}
            >
              <SelectTrigger className="h-9 w-full text-[13px]" id="year-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All years</SelectItem>
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex min-w-0 flex-col">
            <Label htmlFor="sort-filter" className="sr-only">
              Order
            </Label>
            <Select
              value={filters.sort}
              onValueChange={(sort) => updateFilters({ sort })}
            >
              <SelectTrigger className="h-9 w-full text-[13px]" id="sort-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="newest">Newest first</SelectItem>
                <SelectItem value="oldest">Oldest first</SelectItem>
                <SelectItem value="title">Title A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isFiltered && (
          <button
            type="button"
            onClick={resetFilters}
            className="press text-muted-foreground hover:text-foreground inline-flex h-9 w-fit items-center gap-1.5 rounded-[9px] px-2 text-[13px]"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            Clear filters
          </button>
        )}
      </div>

      <div className="min-w-0">
        {filtered.length === 0 ? (
          <div className="text-muted-foreground bg-foreground/[0.03] flex flex-col items-center gap-4 rounded-[24px] px-6 py-16 text-center text-sm">
            <ThinkingOrb variant="scan" size={64} className="text-foreground/50" />
            No publications match these filters.
            <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="rows">
            {filtered.map((pub) => (
              <PublicationCard
                key={pub.id}
                publication={pub}
                query={filters.query.trim()}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PublicationCard({
  publication,
  query,
}: {
  publication: PublicationListItem;
  query: string;
}) {
  const typeConfig = typeStyles[publication.type];
  const statusConfig = statusStyles[publication.status];
  const TypeIcon = typeConfig.Icon;
  const StatusIcon = statusConfig.Icon;
  const venue = publicationVenue(publication);
  const logo =
    publication.journalLogo ||
    publication.conferenceLogo ||
    publication.publisherLogo;
  const link = publicationLink(publication);
  const hasMedia = publication.media.length > 0;

  return (
    <article
      id={publication.slug}
      className={cn(
        "grid scroll-mt-28 gap-6 py-9 first:pt-0 last:pb-0",
        hasMedia && "lg:grid-cols-[minmax(0,1fr)_264px] lg:gap-10",
      )}
    >
      <div className="flex min-w-0 flex-col gap-3.5">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <span className="text-muted-foreground font-mono">
            <HighlightText text={publication.year} query={query} />
          </span>
          <span className={cn("inline-flex items-center gap-1.5 font-medium", typeConfig.ink)}>
            <TypeIcon className="size-3.5" aria-hidden />
            <HighlightText text={publication.type} query={query} />
          </span>
          <span className={cn("inline-flex items-center gap-1.5 font-medium", statusConfig.className)}>
            <StatusIcon className="size-3.5" aria-hidden />
            <HighlightText text={publication.status} query={query} />
          </span>
        </p>

        <h2 className="text-lg leading-snug font-semibold tracking-[-0.015em] text-balance sm:text-xl">
          <Link
            href={publicationHref(publication.slug)}
            className="transition-colors hover:text-[hsl(var(--accent-ink))]"
          >
            <HighlightText text={publication.title} query={query} />
          </Link>
        </h2>

        <p className="text-muted-foreground max-w-[70ch] text-sm leading-relaxed">
          <HighlightText text={publication.authors} query={query} />
        </p>

        {venue && (
          <div className="flex items-center gap-3">
            {logo ? (
              <Image
                src={logo}
                alt=""
                width={32}
                height={32}
                className="size-8 shrink-0 rounded-[8px] bg-white object-contain p-1 shadow-[0_0_0_0.5px_hsl(var(--foreground)/0.12)]"
              />
            ) : (
              <span
                className={cn(
                  "bg-foreground/[0.04] flex size-8 shrink-0 items-center justify-center rounded-[8px]",
                  typeConfig.ink,
                )}
              >
                <PlateIcon className="size-4" />
              </span>
            )}
            <p className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <span className="text-[13px] leading-snug font-medium text-pretty">
                <HighlightText text={venue} query={query} />
              </span>
              <span className="text-muted-foreground flex flex-wrap gap-x-2.5 font-mono text-[11px]">
                {publication.impactFactor && <span>IF {publication.impactFactor}</span>}
                {publication.journalQuartile && (
                  <span className="font-medium text-[hsl(var(--accent-ink))]">
                    {publication.journalQuartile}
                  </span>
                )}
              </span>
            </p>
          </div>
        )}

        <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2">
          {link && (
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="press bg-foreground/[0.05] hover:bg-foreground/[0.08] inline-flex h-8 items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium text-[hsl(var(--accent-ink))] shadow-[inset_0_0_0_0.5px_hsl(var(--foreground)/0.1)]"
            >
              <span>{link.label}</span>
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
          {publication.doi && publication.preprint && (
            <a
              href={publication.preprint}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground inline-flex h-8 items-center gap-1.5 text-xs font-medium transition-colors"
            >
              Preprint
              <ExternalLink className="size-3" aria-hidden />
            </a>
          )}
        </div>
      </div>

      {hasMedia && (
        <div className="order-first flex min-w-0 justify-start lg:order-none lg:justify-end">
          <PublicationMediaPreview
            media={publication.media}
            title={publication.title}
          />
        </div>
      )}
    </article>
  );
}

export function PublicationMediaPreview({
  media,
  title,
}: {
  media: PublicationMediaItem[];
  title: string;
}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  return (
    <>
      <div className="flex items-center justify-center overflow-visible">
        <StackedImageDeck
          photos={media.map((item) => item.photo)}
          alt={title}
          alts={media.map((item) => item.alt)}
          imageWidth={264}
          imageHeight={198}
          sizes="264px"
          quality={86}
          fit="contain"
          imageClassName="bg-white"
          stackSize={Math.min(3, media.length)}
          className={cn(DECK_SIZE.landscape, "rounded-[18px]")}
          onImageClick={setLightboxIndex}
        />
      </div>
      {lightboxIndex !== null && (
        <ImageLightbox
          photos={media.map((item) => item.full)}
          alt={title}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </>
  );
}
