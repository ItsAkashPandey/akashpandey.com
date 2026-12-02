import siteData from "@/data/site.json";
import type { Metadata } from "next";

const NAME = "Dr. Akash Kumar";

/**
 * Metadata for a section of the site. The title, description and address are
 * repeated in the Open Graph and Twitter fields: without them a shared link
 * to the section would carry the home page's.
 */
export function sectionMetadata({
  title,
  heading,
  description,
  path,
  images,
}: {
  /** For the sub-pages' title template and the breadcrumb. */
  title: string;
  /** The section page's own <title>, when it says more than `title`. */
  heading?: string;
  description: string;
  path: string;
  images?: string[];
}): Metadata {
  const full = `${heading ?? title} | ${NAME}`;
  return {
    title: { default: heading ?? title, template: `%s | ${NAME}` },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: NAME,
      url: `${siteData.url}${path}`,
      title: full,
      description,
      ...(images ? { images } : {}),
    },
    twitter: { card: "summary_large_image", title: full, description },
  };
}
