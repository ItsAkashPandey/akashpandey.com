// Renders the site's clay 3D assets with three.js in headless Edge:
//
//   node scripts/render-3d-assets.mjs icons     public/img/3d/<name>.{webp,avif}
//   node scripts/render-3d-assets.mjs tools     public/skills/3d/<logo>.webp
//   node scripts/render-3d-assets.mjs video     public/img/3d/drone-flight.webm
//
// All three share one camera language, one top-left key light and one clay
// material set (scripts/render3d/scene.js), so they read as a family. The
// output is committed; rerun only when a model changes.
import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const out = path.join(root, "public", "img", "3d");
const mode = process.argv[2] ?? "icons";
const ICONS = [
  "phenocam",
  "satellite",
  "drone",
  "sprout",
  "papers",
  "tripod",
  "globe",
  "weather",
];

const MIME = {
  ".js": "text/javascript",
  ".html": "text/html",
  ".webp": "image/webp",
  ".png": "image/png",
};

// The skills page: instruments are modelled (scene.js `tools`), software is a
// clay tile carrying the product's own mark from public/skills/<name>.webp.
// Each product's tile in its own brand colour, with its mark in white on it.
const BRAND = {
  python: "#3776ab",
  R: "#276dc3",
  latex: "#00807f",
  gee: "#1a73e8",
  qgis: "#589632",
  arcgis: "#2c7ac3",
  erdas: "#0d3b5e",
  envi: "#00539b",
  pix4d: "#d9233f",
  scene: "#0067b1",
  cloudcompare: "#2f6f9f",
  autocad: "#d7193f",
  revit: "#1b6ac9",
  stadd: "#008fd5",
};

/**
 * The mark as white on transparent: dark parts of the source become solid
 * white, light parts thin out, so inner detail survives the recolour.
 */
async function whiteMark(name) {
  const { data, info } = await sharp(path.join(root, "public", "skills", `${name}.webp`))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let lo = 255;
  let hi = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 40) continue;
    const l = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    lo = Math.min(lo, l);
    hi = Math.max(hi, l);
  }
  const span = Math.max(1, hi - lo);
  const opaque = !(await sharp(path.join(root, "public", "skills", `${name}.webp`)).metadata()).hasAlpha;
  for (let i = 0; i < data.length; i += 4) {
    const l = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const ink = 1 - ((l - lo) / span) * 0.85;
    const alpha = opaque ? (l > hi - 8 ? 0 : 255) : data[i + 3];
    data[i] = data[i + 1] = data[i + 2] = 255;
    data[i + 3] = Math.round(alpha * Math.min(1, Math.max(0, ink)));
  }
  const png = await sharp(data, { raw: info }).png().toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

const SOFTWARE = [
  "python",
  "R",
  "latex",
  "gee",
  "qgis",
  "arcgis",
  "erdas",
  "envi",
  "pix4d",
  "scene",
  "cloudcompare",
  "autocad",
  "revit",
  "stadd",
];

const PAGE = `<!doctype html><html><head><style>html,body{margin:0;background:transparent;overflow:hidden}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>
</head><body><script type="module">
import * as S from "/scene.js";
window.S = S;
window.ready = true;
</script></body></html>`;

async function serve(page) {
  await page.route("http://render.local/**", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/" || url.pathname === "/index.html") {
      return route.fulfill({ contentType: "text/html", body: PAGE });
    }
    const file = url.pathname.startsWith("/three/")
      ? path.join(root, "node_modules", "three", url.pathname.slice(7))
      : url.pathname.startsWith("/public/")
        ? path.join(root, "public", url.pathname.slice(8))
        : path.join(root, "scripts", "render3d", url.pathname.slice(1));
    try {
      const body = await fs.readFile(file);
      return route.fulfill({
        contentType: MIME[path.extname(file)] ?? "application/octet-stream",
        body,
      });
    } catch {
      return route.fulfill({ status: 404, body: "" });
    }
  });
  await page.goto("http://render.local/");
  await page.waitForFunction(() => window.ready === true);
}

const fromDataUrl = (url) => Buffer.from(url.split(",")[1], "base64");

async function icons(page) {
  await fs.mkdir(out, { recursive: true });
  for (const name of ICONS) {
    const png = await page.evaluate(async (name) => {
      const { stage, models, fit } = window.S;
      document.body.innerHTML = "";
      const { renderer, scene, camera } = stage([640, 640]);
      const model = fit(models[name](), 1);
      model.rotation.y = -0.5;
      scene.add(model);
      const d = 4.55;
      camera.position.set(0.58 * d, 0.46 * d, 0.67 * d);
      camera.lookAt(0, -0.02, 0);
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL("image/png");
    }, name);
    const buffer = await sharp(fromDataUrl(png))
      .trim({ threshold: 2 })
      .toBuffer();
    const square = await sharp(buffer)
      .resize(300, 300, {
        fit: "contain",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .extend({
        top: 10,
        bottom: 10,
        left: 10,
        right: 10,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .png()
      .toBuffer();
    await sharp(square)
      .webp({ quality: 86, alphaQuality: 90 })
      .toFile(path.join(out, `${name}.webp`));
    await sharp(square)
      .avif({ quality: 62 })
      .toFile(path.join(out, `${name}.avif`));
    console.log(`[3d] ${name}`);
  }
}

/** Trims a transparent render and pads it into a square of `size`. */
async function square(png, size, pad) {
  const trimmed = await sharp(fromDataUrl(png)).trim({ threshold: 2 }).toBuffer();
  return sharp(trimmed)
    .resize(size - pad * 2, size - pad * 2, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .extend({
      top: pad,
      bottom: pad,
      left: pad,
      right: pad,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();
}

async function tools(page) {
  const dir = path.join(root, "public", "skills", "3d");
  await fs.mkdir(dir, { recursive: true });
  const instruments = await page.evaluate(() => Object.keys(window.S.tools));
  const only = process.env.ONLY;
  const jobs = [
    ...(only === "software" ? [] : instruments.map((name) => ({ name, kind: "model" }))),
    ...(only === "instruments"
      ? []
      : await Promise.all(
          SOFTWARE.map(async (name) => ({
            name,
            kind: "tile",
            mark: await whiteMark(name),
            tile: parseInt(BRAND[name].slice(1), 16),
          })),
        )),
  ];
  for (const job of jobs) {
    const png = await page.evaluate(async ({ name, kind, mark, tile }) => {
      const { stage, tools, logoTile, fit } = window.S;
      document.body.innerHTML = "";
      const { renderer, scene, camera } = stage([640, 640]);
      const model = fit(
        kind === "model"
          ? tools[name]()
          : await logoTile(mark, { tile }),
        1,
      );
      model.rotation.y = -0.5;
      scene.add(model);
      const d = 4.55;
      camera.position.set(0.58 * d, 0.46 * d, 0.67 * d);
      camera.lookAt(0, -0.02, 0);
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL("image/png");
    }, job);
    await sharp(await square(png, 240, 8))
      .webp({ quality: 88, alphaQuality: 92 })
      .toFile(
        path.join(dir, `${job.kind === "tile" ? "app-" : ""}${job.name}.webp`),
      );
    console.log(`[3d] ${job.kind} ${job.name}`);
  }
}

async function video(page) {
  // The drone lifts off the field, climbs and drifts over the rows, then
  // holds. Recorded in the page with MediaRecorder from the canvas stream;
  // the site shows a still of the last frame on top when it ends, so the
  // stop is invisible.
  const { clip, poster } = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const { stage, station, fit } = window.S;
        document.body.innerHTML = "";
        const { renderer, scene, camera } = stage([1280, 720]);
        renderer.setClearColor(0xeef1f5, 1);
        const model = fit(station(), 1);
        scene.add(model);
        const drone = model.getObjectByName("drone");
        const ease = (x) => 1 - Math.pow(1 - x, 3);
        const pose = (t) => {
          const e = ease(t);
          drone.position.set(-0.4 + e * 1.0, 0.22 + e * 1.35, 0.9 - e * 0.4);
          drone.rotation.y = 0.2 + e * 0.5;
          const d = 3.5 - e * 0.35;
          const a = 0.55 - e * 0.25;
          camera.position.set(Math.sin(a) * d, 1.2 + e * 0.35, Math.cos(a) * d);
          camera.lookAt(0, 0.12, 0);
          renderer.render(scene, camera);
        };
        pose(0);
        const stream = renderer.domElement.captureStream(30);
        const type = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
          ? "video/webm;codecs=vp9"
          : "video/webm";
        const recorder = new MediaRecorder(stream, {
          mimeType: type,
          videoBitsPerSecond: 3_000_000,
        });
        const chunks = [];
        recorder.ondataavailable = (event) => chunks.push(event.data);
        recorder.onstop = async () => {
          const blob = new Blob(chunks, { type: "video/webm" });
          const reader = new FileReader();
          reader.onload = () =>
            resolve({
              clip: reader.result,
              poster: renderer.domElement.toDataURL("image/png"),
            });
          reader.readAsDataURL(blob);
        };
        recorder.start();
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / 5200);
          pose(t);
          if (t < 1) requestAnimationFrame(tick);
          else setTimeout(() => recorder.stop(), 600);
        };
        requestAnimationFrame(tick);
      }),
  );
  await fs.mkdir(out, { recursive: true });
  await fs.writeFile(path.join(out, "drone-flight.webm"), fromDataUrl(clip));
  await sharp(fromDataUrl(poster))
    .resize(1280)
    .webp({ quality: 80 })
    .toFile(path.join(out, "drone-flight-last.webp"));
  console.log("[3d] drone-flight.webm");
}

const browser = await chromium.launch({
  channel: "msedge",
  args: ["--use-angle=default", "--enable-gpu", "--ignore-gpu-blocklist"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
  });
  await serve(page);
  if (mode === "video") await video(page);
  else if (mode === "tools") await tools(page);
  else await icons(page);
} finally {
  await browser.close();
}
