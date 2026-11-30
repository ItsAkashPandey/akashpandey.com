import Activities from "@/components/Activities";

export default async function ActivitiesPage() {
  return (
    <article className="page-shell gap-10">
      <header className="page-heading">
        <h1 className="title">my activities.</h1>
      </header>
      <Activities />
    </article>
  );
}
