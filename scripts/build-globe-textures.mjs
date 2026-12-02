// Builds the two pictures the contact globe is drawn from:
//   public/globe/land.webp    land mask, softened so its 50% line is a smooth coast
//   public/globe/relief.webp  shaded relief, light grey on flat ground
//
// Coastlines come from Natural Earth through the world-atlas package. The
// relief is Natural Earth's SR_50M raster (both public domain); download it
// from naturalearthdata.com and pass the path to the .tif:
//   node scripts/build-globe-textures.mjs path/to/SR_50M.tif
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import sharp from "sharp";
import { feature } from "topojson-client";

const WIDTH = 8192;
const HEIGHT = 4096;

const require = createRequire(import.meta.url);
const topology = JSON.parse(
  readFileSync(require.resolve("world-atlas/land-10m.json"), "utf8"),
);
const land = feature(topology, topology.objects.land);

const x = (lon) => (((lon + 180) / 360) * WIDTH).toFixed(1);
const y = (lat) => (((90 - lat) / 180) * HEIGHT).toFixed(1);
// A ring over the antimeridian is drawn unbroken, past the edge of the map,
// and again one turn to either side, instead of jumping back across it.
const ring = (points) => {
  let turn = 0;
  const unbroken = points.map(([lon, lat], i) => {
    const step = i ? lon - points[i - 1][0] : 0;
    if (step > 180) turn -= 360;
    if (step < -180) turn += 360;
    return [lon + turn, lat];
  });
  return [-360, 0, 360]
    .map(
      (shift) =>
        unbroken
          .map(([lon, lat], i) => `${i ? "L" : "M"}${x(lon + shift)} ${y(lat)}`)
          .join("") + "Z",
    )
    .join("");
};

const paths = [];
for (const { geometry } of land.features) {
  const polygons =
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  for (const polygon of polygons) paths.push(polygon.map(ring).join(""));
}
// Antarctica's outline stops short of the pole; the last rect fills it in.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}"><rect width="100%" height="100%" fill="#000"/><path fill="#fff" fill-rule="evenodd" d="${paths.join("")}"/><rect y="${y(-84)}" width="100%" height="100%" fill="#fff"/></svg>`;

mkdirSync("public/globe", { recursive: true });

const mask = await sharp(Buffer.from(svg), { unlimited: true })
  .greyscale()
  .blur(2.2)
  .png()
  .toBuffer();
await sharp(mask)
  .resize(4096, 2048)
  .webp({ quality: 80 })
  .toFile("public/globe/land.webp");

const source = process.argv[2];
if (source) {
  await sharp(source, { limitInputPixels: false })
    .greyscale()
    .resize(4096, 2048, { kernel: "lanczos3" })
    .webp({ quality: 62 })
    .toFile("public/globe/relief.webp");
}
