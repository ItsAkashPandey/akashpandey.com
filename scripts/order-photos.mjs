// Puts every activity's photos in a calm visual order and writes it to
// src/data/photo-order.json, which the site reads instead of plain file-name
// order.
//
//   npm run order-photos
//
// The photos carry no capture dates (no EXIF), so the order comes from the
// pictures themselves: the cover (1.webp) stays first, then each next photo
// is the one closest in colour and layout to the one before it. Shots from
// the same moment end up side by side, and the colours drift gradually
// through the set (skies to greens to earth, say) instead of jumping about.
//
// Rerun after adding photos; until then new files are shown after the
// ordered ones. The JSON can also be edited by hand.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const outFile = path.join(root, "src", "data", "photo-order.json");
const RASTER = /\.(jpe?g|png|webp|avif)$/i;
const GRID = 6;

/** sRGB 0-255 to CIELAB (D65). */
function toLab(r, g, b) {
  const lin = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const R = lin(r);
  const G = lin(g);
  const B = lin(b);
  const x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  const y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  const z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

/** A small colour signature: the mean colour plus a coarse colour layout. */
async function signature(file) {
  const { data } = await sharp(file)
    .rotate()
    .resize(GRID, GRID, { fit: "cover" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const cells = [];
  for (let i = 0; i < data.length; i += 3)
    cells.push(toLab(data[i], data[i + 1], data[i + 2]));
  const mean = [0, 1, 2].map(
    (k) => cells.reduce((sum, cell) => sum + cell[k], 0) / cells.length,
  );
  return { mean, cells };
}

/** Mean colour counts most; the layout term keeps one scene's shots together. */
function distance(a, b) {
  let mean = 0;
  for (let k = 0; k < 3; k += 1)
    mean += ((a.mean[k] - b.mean[k]) * (k === 0 ? 0.8 : 1.4)) ** 2;
  let layout = 0;
  for (let i = 0; i < a.cells.length; i += 1) {
    for (let k = 0; k < 3; k += 1)
      layout += (a.cells[i][k] - b.cells[i][k]) ** 2;
  }
  return Math.sqrt(mean) + 0.35 * Math.sqrt(layout / a.cells.length);
}

/** Nearest-neighbour chain from the cover, then 2-opt to remove crossings. */
function order(items) {
  if (items.length <= 2) return items;
  const [cover, ...rest] = items;
  const chain = [cover];
  const left = new Set(rest);
  while (left.size) {
    const last = chain[chain.length - 1];
    let best = null;
    let bestD = Infinity;
    for (const item of left) {
      const d = distance(last.sig, item.sig);
      if (d < bestD) {
        bestD = d;
        best = item;
      }
    }
    chain.push(best);
    left.delete(best);
  }
  // 2-opt on an open path; the cover stays at index 0.
  const d = (i, j) => distance(chain[i].sig, chain[j].sig);
  let improved = true;
  let rounds = 0;
  while (improved && rounds < 50) {
    improved = false;
    rounds += 1;
    for (let i = 1; i < chain.length - 1; i += 1) {
      for (let j = i + 1; j < chain.length; j += 1) {
        const before = d(i - 1, i) + (j + 1 < chain.length ? d(j, j + 1) : 0);
        const after = d(i - 1, j) + (j + 1 < chain.length ? d(i, j + 1) : 0);
        if (after + 1e-6 < before) {
          const segment = chain.slice(i, j + 1).reverse();
          chain.splice(i, segment.length, ...segment);
          improved = true;
        }
      }
    }
  }
  return chain;
}

/** "1.webp" first, then numeric, matching src/lib/activity-images.ts. */
const byName = (a, b) => {
  const n = (name) => {
    const match = name.match(/^0*(\d+)/);
    const value = match ? Number(match[1]) : Infinity;
    return value === 1 ? -1 : value === 0 ? 1e9 : value;
  };
  return n(a) - n(b) || a.localeCompare(b);
};

const { activities } = JSON.parse(
  await fs.readFile(path.join(root, "src", "data", "activities.json"), "utf8"),
);
const result = {};
for (const activity of activities) {
  const folder = activity.imageFolder;
  if (!folder || result[folder]) continue;
  const dir = path.join(root, "public", folder);
  let files;
  try {
    files = (await fs.readdir(dir))
      .filter((file) => RASTER.test(file))
      .sort(byName);
  } catch {
    continue;
  }
  const items = [];
  for (const file of files)
    items.push({ file, sig: await signature(path.join(dir, file)) });
  result[folder] = order(items).map((item) => item.file);
  console.log(`[order] ${folder}: ${files.length} photos`);
}

await fs.writeFile(outFile, `${JSON.stringify(result, null, 2)}\n`);
console.log(`[order] wrote ${path.relative(root, outFile)}`);
