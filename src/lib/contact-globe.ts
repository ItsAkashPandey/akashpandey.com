import { getActivityListItems } from "@/components/Activities";
import { buildGlobeData, type GlobeItem } from "@/lib/globe-data";
import type { LngLat } from "@/lib/map/map-types";
import type { Photo } from "@/lib/photo";
import { getPhoto } from "@/lib/photos";

export type PlaceItem = Pick<GlobeItem, "title" | "when" | "href" | "place"> & {
  photo?: Photo;
};

export type PlaceStop = {
  id: string;
  city: string;
  country: string;
  coordinates: LngLat;
  distanceKm: number;
  /** The places.json keys in this city, for ?place= links. */
  places: string[];
  items: PlaceItem[];
  /** What the place looks like. */
  cover?: Photo;
  /** Set when the cover is somebody else's photo. */
  credit?: { text: string; href: string };
};

/** Photos that show the place itself, where an activity's cover doesn't. */
const VIEWS: Record<string, string> = {
  roorkee: "/Foundation_Day_2022/1.webp",
  mumbai: "/TIPS_Bombay/11.webp",
  almora: "/RUTAG_Almora/10.webp",
  goa: "/InGARSS_Goa/12.webp",
  haridwar: "/PhenoCam_Installation_KVK/1.webp",
  ahmedabad: "/INSPACe_Industry_Connect_2026/04-venue.webp",
  tirupati: "/Dronagiri/12.webp",
};

const STOCK: Record<string, { photo: Photo; text: string; href: string }> = {
  bengaluru: {
    photo: { src: "/img/places/bengaluru.webp", width: 960, height: 640 },
    text: "Deepanjan Ghosh, CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Vidhana_Soudha_LE.jpg",
  },
  meerut: {
    photo: { src: "/img/places/meerut.webp", width: 960, height: 720 },
    text: "Avnisuta, CC BY 4.0",
    href: "https://commons.wikimedia.org/wiki/File:MeerutIMG_20250218_104944.jpg",
  },
};

/** The contact globe's cities, each with what happened there and a photo. */
export function buildPlaceStops(): PlaceStop[] {
  const covers = new Map(
    getActivityListItems().map((activity) => [
      activity.slug,
      activity.photos[0]?.src,
    ]),
  );
  return buildGlobeData().stops.map((stop) => {
    const items = stop.items.map(({ title, when, href, place }) => {
      const cover = covers.get(href.split("/").pop() ?? "");
      return {
        title,
        when,
        href,
        place,
        ...(cover ? { photo: getPhoto(cover, false) } : {}),
      };
    });
    const view = VIEWS[stop.id];
    const own = view
      ? getPhoto(view, false)
      : items.find((item) => item.photo)?.photo;
    const stock = own ? undefined : STOCK[stop.id];
    return {
      id: stop.id,
      city: stop.city,
      country: stop.country,
      coordinates: stop.coordinates,
      distanceKm: stop.distanceKm,
      places: [...new Set(stop.items.map((item) => item.placeId))],
      items,
      cover: own ?? stock?.photo,
      ...(stock ? { credit: { text: stock.text, href: stock.href } } : {}),
    };
  });
}
