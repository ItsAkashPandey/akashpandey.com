/**
 * Resolves the `?place=` or `?city=` query other pages use to open the globe
 * at a place. `place` is a places.json key and wins if present; `city` is a
 * stop id. Anything else gives null, so a stale link just shows the opening
 * view.
 */
export function focusedStop<T extends { id: string; places: string[] }>(
  stops: T[],
  search: string,
): T | null {
  const params = new URLSearchParams(search);
  const read = (key: string) => params.get(key)?.trim().toLowerCase() ?? "";

  const place = read("place");
  if (place) return stops.find((stop) => stop.places.includes(place)) ?? null;

  const city = read("city");
  return stops.find((stop) => stop.id === city) ?? null;
}
