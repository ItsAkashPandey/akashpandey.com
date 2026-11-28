import ContactForm from "@/components/ContactForm";
import LocalTime from "@/components/contact/LocalTime";
import ThinkingOrb from "@/components/fx/ThinkingOrb";
import MapLegend from "@/components/map/MapLegend";
import Socials from "@/components/Socials";
import { buildMapData } from "@/lib/map/map-data";
import dynamic from "next/dynamic";

const LocationMap = dynamic(() => import("@/components/LocationMap"), {
  loading: () => (
    <div className="bg-muted text-muted-foreground flex h-[22rem] w-full flex-col items-center justify-center gap-3 text-sm sm:h-[34rem]">
      <ThinkingOrb variant="grid" size={64} className="text-foreground/60" />
      Loading the map
    </div>
  ),
});

export default function ContactPage() {
  return (
    <article className="page-shell">
      <header className="page-heading">
        <h1 className="title">contact me.</h1>
        <p className="page-lede">
          For collaborations, research questions, talks, or just a hello, send a
          message here or email{" "}
          <a
            className="link-ink font-medium underline decoration-current/30 underline-offset-4"
            href="mailto:akash_k@ce.iitr.ac.in"
          >
            akash_k@ce.iitr.ac.in
          </a>
          .
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.55fr)] lg:gap-8">
        <ContactForm />
        <aside className="flex flex-col gap-8 lg:pt-2">
          <div className="flex flex-col gap-2">
            <h2 className="text-sm font-medium">In Roorkee it is</h2>
            <LocalTime />
            <p className="text-muted-foreground text-sm">
              IIT Roorkee, Uttarakhand, India
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-medium">Elsewhere</h2>
            <Socials />
          </div>
        </aside>
      </div>

      <section
        id="map"
        aria-labelledby="map-heading"
        className="flex scroll-mt-24 flex-col gap-5 pt-8"
      >
        <div className="flex flex-col gap-3">
          <h2 id="map-heading" className="section-title">
            places on the map
          </h2>
          <p className="text-muted-foreground max-w-[64ch]">
            Every place I have studied, worked or turned up for an activity is
            pinned. Share your location and the map draws the great circle
            between us.
          </p>
        </div>
        <div className="map-frame relative">
          <LocationMap data={buildMapData()} />
        </div>
        <MapLegend />
      </section>
    </article>
  );
}
