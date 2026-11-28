import { getPublication, getPublications } from "@/lib/content";
import {
  publicationHref,
  publicationLink,
  publicationVenue,
  splitAuthors,
} from "@/lib/content-utils";
import { toPublicationListItem } from "@/lib/publication-items";
import type { Publication } from "@/lib/schemas";
import {
  breadcrumbSchema,
  jsonLdProps,
  publicationSchema,
} from "@/lib/structured-data";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import CopyCitation from "@/components/publications/CopyCitation";
import FigureGallery from "@/components/publications/FigureGallery";
import { buttonVariants } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublications().map((publication) => ({ slug: publication.slug }));
}

function summary(publication: Publication) {
  const venue = publicationVenue(publication);
  return `${publication.type} by ${publication.authors}${
    venue ? `, ${venue}` : ""
  }, ${publication.year}. ${publication.status}.`;
}

/**
 * Highwire tags, which Google Scholar reads to list a paper and link this
 * page as a version of it. Only for work that is out or accepted.
 */
function scholarTags(
  publication: Publication,
): Record<string, string | string[]> {
  if (publication.status !== "Published" && publication.status !== "Accepted") {
    return {};
  }
  const [firstPage, lastPage] = (publication.pages ?? "").split(/[-–]/);
  const tags: Record<string, string | string[]> = {
    citation_title: publication.title,
    citation_author: splitAuthors(publication.authors),
    citation_publication_date: String(publication.year),
  };
  if (publication.journal) tags.citation_journal_title = publication.journal;
  if (publication.conference)
    tags.citation_conference_title = publication.conference;
  if (publication.book) tags.citation_inbook_title = publication.book;
  if (publication.publisher) tags.citation_publisher = publication.publisher;
  if (publication.volume) tags.citation_volume = String(publication.volume);
  if (firstPage) tags.citation_firstpage = firstPage.trim();
  if (lastPage) tags.citation_lastpage = lastPage.trim();
  if (publication.doi) {
    tags.citation_doi = publication.doi.replace(
      /^https?:\/\/(dx\.)?doi\.org\//,
      "",
    );
  }
  return tags;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const publication = getPublication(slug);
  if (!publication) return {};
  return {
    title: publication.title,
    description: summary(publication),
    alternates: { canonical: publicationHref(slug) },
    // Drafts get a page for linking, but stay out of search results.
    ...(publication.status === "In Preparation"
      ? { robots: { index: false, follow: true } }
      : {}),
    openGraph: {
      type: "article",
      title: publication.title,
      description: summary(publication),
      url: publicationHref(slug),
    },
    other: scholarTags(publication),
  };
}

/** A plain reference in the usual order: authors (year). Title. Venue. DOI. */
function citation(publication: Publication) {
  const venue = publicationVenue(publication);
  const locator = [
    publication.volume ? `${publication.volume}` : "",
    publication.article ? `${publication.article}` : "",
    publication.pages ? `pp. ${publication.pages}` : "",
  ]
    .filter(Boolean)
    .join(", ");
  return [
    `${publication.authors} (${publication.year}).`,
    `${publication.title}.`,
    venue ? `${venue}${locator ? `, ${locator}` : ""}.` : "",
    publication.doi ?? publication.preprint ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export default async function PublicationPage({ params }: Params) {
  const { slug } = await params;
  const publication = getPublication(slug);
  if (!publication) notFound();

  const item = toPublicationListItem(publication);
  const link = publicationLink(publication);
  const venue = publicationVenue(publication);

  return (
    <article className="page-shell gap-14">
      <script
        {...jsonLdProps({
          "@context": "https://schema.org",
          ...publicationSchema(publication),
        })}
      />
      <script
        {...jsonLdProps(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Publications", path: "/publications" },
            { name: publication.title, path: publicationHref(slug) },
          ]),
        )}
      />

      <div className="flex flex-col gap-8">
        <nav aria-label="Breadcrumb">
          <Link
            href={`/publications#${slug}`}
            className="press text-muted-foreground hover:text-foreground inline-flex h-9 items-center gap-1.5 rounded-[10px] pr-3 text-sm font-medium"
          >
            <ArrowLeft className="size-4" aria-hidden />
            All publications
          </Link>
        </nav>

        <header className="flex max-w-4xl flex-col gap-5">
          <p className="flex flex-wrap items-center gap-2">
            <span className="chip">{publication.type}</span>
            <span
              className={
                publication.status === "Published" || publication.status === "Accepted"
                  ? "chip chip-accent"
                  : "chip"
              }
            >
              {publication.status}
            </span>
            <span className="mono-label ml-1">{publication.year}</span>
          </p>
          <h1 className="text-[clamp(1.9rem,1.1rem+2.6vw,3.2rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-balance">
            {publication.title}
          </h1>
          <p className="text-lg leading-relaxed">{publication.authors}</p>
          {venue && (
            <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="text-foreground/85 font-medium">{venue}</span>
              {publication.journalQuartile && (
                <span className="font-mono text-sm text-[hsl(var(--accent-ink))]">
                  {publication.journalQuartile}
                </span>
              )}
              {publication.impactFactor && (
                <span className="mono-label">IF {publication.impactFactor}</span>
              )}
            </p>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-3">
            {link && (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ size: "lg" }))}
              >
                {link.label}
                <ArrowUpRight aria-hidden />
              </a>
            )}
            {publication.doi && publication.preprint && (
              <a
                href={publication.preprint}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
              >
                Preprint
                <ArrowUpRight aria-hidden />
              </a>
            )}
          </div>
        </header>
      </div>

      {item.media.length > 0 && (
        <section aria-label="Figures">
          <FigureGallery media={item.media} title={publication.title} />
        </section>
      )}

      <section aria-labelledby="cite-heading" className="flex flex-col gap-4">
        <h2 id="cite-heading" className="section-title">
          cite
        </h2>
        <CopyCitation text={citation(publication)} />
      </section>
    </article>
  );
}
