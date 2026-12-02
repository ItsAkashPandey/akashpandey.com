import PublicationsWithSearch from "@/components/PublicationsWithSearch";
import { getPublications } from "@/lib/content";
import { toPublicationListItem } from "@/lib/publication-items";
import {
  breadcrumbSchema,
  jsonLdProps,
  publicationsSchema,
} from "@/lib/structured-data";

export default function PublicationsPage() {
  const publications = getPublications();

  return (
    <article className="page-shell gap-10">
      <script {...jsonLdProps(publicationsSchema(publications))} />
      <script
        {...jsonLdProps(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Publications", path: "/publications" },
          ]),
        )}
      />
      <header className="page-heading">
        <h1 className="title">my publications.</h1>
      </header>
      <PublicationsWithSearch
        publications={publications.map(toPublicationListItem)}
      />
    </article>
  );
}
