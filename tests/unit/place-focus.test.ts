import { buildPlaceStops } from "@/lib/contact-globe";
import { focusedStop } from "@/lib/place-focus";
import { describe, expect, it } from "vitest";

const stops = [
  { id: "roorkee", places: ["iit-roorkee", "mac-iit-roorkee"] },
  { id: "haridwar", places: ["kvk-dhanauri"] },
  { id: "vienna", places: ["austria-center-vienna"] },
];
const idOf = (search: string) => focusedStop(stops, search)?.id ?? null;

describe("focusedStop", () => {
  it("finds a city by place id or by its own id", () => {
    expect(idOf("?place=kvk-dhanauri")).toBe("haridwar");
    expect(idOf("?city=vienna")).toBe("vienna");
  });

  it("ignores case and stray spaces", () => {
    expect(idOf("?place=%20KVK-Dhanauri%20")).toBe("haridwar");
    expect(idOf("?city=VIENNA")).toBe("vienna");
  });

  it("prefers place over city", () => {
    expect(idOf("?place=mac-iit-roorkee&city=vienna")).toBe("roorkee");
  });

  it("gives null for anything it does not know", () => {
    expect(idOf("?place=nowhere")).toBeNull();
    expect(idOf("?city=nowhere")).toBeNull();
    expect(idOf("")).toBeNull();
  });
});

describe("buildPlaceStops", () => {
  it("has a photo for every city, credited when it is not my own", () => {
    for (const stop of buildPlaceStops()) {
      expect(stop.cover, stop.city).toBeTruthy();
      if (stop.cover?.src.startsWith("/img/places/"))
        expect(stop.credit, stop.city).toBeTruthy();
    }
  });
});
