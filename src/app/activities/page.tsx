import Activities from "@/components/Activities";
import { getActivities } from "@/lib/content";
import { activityHref } from "@/lib/content-utils";
import {
  breadcrumbSchema,
  jsonLdProps,
  pageSchema,
} from "@/lib/structured-data";

export default async function ActivitiesPage() {
  return (
    <article className="page-shell gap-10">
      <script
        {...jsonLdProps(
          pageSchema(
            "CollectionPage",
            "Activities",
            "/activities",
            getActivities().map(({ name, slug }) => ({
              name,
              path: activityHref(slug),
            })),
          ),
        )}
      />
      <script
        {...jsonLdProps(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Activities", path: "/activities" },
          ]),
        )}
      />
      <header className="page-heading">
        <h1 className="title">my activities.</h1>
      </header>
      <Activities />
    </article>
  );
}
