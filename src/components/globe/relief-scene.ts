import {
  BackSide,
  Color,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  NoColorSpace,
  PerspectiveCamera,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Texture,
} from "three";

type Pin = { id: string; coordinates: [longitude: number, latitude: number] };

/** Where a pin sits on the canvas, in CSS pixels. */
export type PinPosition = {
  id: string;
  x: number;
  y: number;
  visible: boolean;
};

type Options = {
  canvas: HTMLCanvasElement;
  /** The element that takes the drags: the canvas and the pins over it. */
  surface: HTMLElement;
  pins: Pin[];
  dark: boolean;
  reducedMotion: boolean;
  /** After every drawn frame, so the page can move its pins along. */
  onFrame: (positions: PinPosition[]) => void;
};

export type ReliefScene = {
  flyTo: (id: string, altitude?: number, instant?: boolean) => void;
  /** Closes in on the given pins until they come apart. */
  frame: (ids: string[]) => void;
  zoomBy: (factor: number) => void;
  overview: () => void;
  setDark: (dark: boolean) => void;
  setActive: (active: boolean) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

type View = { lon: number; lat: number; altitude: number };

const DEG = Math.PI / 180;
const FOV = 30;
/** Camera heights above the surface: the whole globe, and the closest look. */
const ALT_MAX = 3.14;
const ALT_MIN = 0.16;
/** The opening view: India, and the world around it. */
const OVERVIEW: View = { lon: 72, lat: 22, altitude: ALT_MAX };

function toVector(longitude: number, latitude: number) {
  const phi = latitude * DEG;
  const lambda = longitude * DEG;
  return new Vector3(
    Math.cos(phi) * Math.sin(lambda),
    Math.sin(phi),
    Math.cos(phi) * Math.cos(lambda),
  );
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

const PALETTE = {
  light: {
    uOceanLit: "#e4eef1",
    uOceanDeep: "#b3c9cf",
    uLandColor: "#f7f8f4",
    uReliefColor: "#5d7a68",
    uCoast: "#8fa8a0",
    uRim: "#ffffff",
    air: "#9db7bb",
  },
  dark: {
    uOceanLit: "#1b2430",
    uOceanDeep: "#0b1017",
    uLandColor: "#5a6b69",
    uReliefColor: "#121a1c",
    uCoast: "#8fb3a6",
    uRim: "#86b7a8",
    air: "#6fa394",
  },
};

export function createReliefScene(options: Options): ReliefScene | null {
  const { canvas, surface, pins, reducedMotion } = options;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  let active = false;
  let frame = 0;
  let previous = 0;
  let loaded = 0;
  let loadedAt = 0;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.02, 20);
  const globe = new Group();
  scene.add(globe);

  const loader = new TextureLoader();
  function load(src: string): Texture {
    const texture = loader.load(src, () => {
      loaded += 1;
      if (loaded === 2) loadedAt = performance.now();
      requestRender();
    });
    texture.colorSpace = NoColorSpace;
    texture.wrapS = RepeatWrapping;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return texture;
  }

  // A matte globe with shaded relief: light comes from the top left, the sea
  // deepens away from it, and mountains are drawn by their own shadows.
  const colors = {
    uOceanLit: { value: new Color() },
    uOceanDeep: { value: new Color() },
    uLandColor: { value: new Color() },
    uReliefColor: { value: new Color() },
    uCoast: { value: new Color() },
    uRim: { value: new Color() },
  };
  const uniforms = {
    ...colors,
    uLand: { value: load("/globe/land.webp") },
    uRelief: { value: load("/globe/relief.webp") },
    uShow: { value: 0 },
    uDark: { value: 0 },
    uNear: { value: 0 },
    uDisc: { value: new Vector2(1, 1) },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uLand;
      uniform sampler2D uRelief;
      uniform float uShow;
      uniform vec3 uOceanLit;
      uniform vec3 uOceanDeep;
      uniform vec3 uLandColor;
      uniform vec3 uReliefColor;
      uniform vec3 uCoast;
      uniform vec3 uRim;
      uniform float uDark;
      uniform float uNear;
      uniform vec2 uDisc;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec3 n = normalize(vNormal);
        // Close up, the round window itself is lit like the globe, so it
        // keeps its shape at every zoom.
        vec2 disc = (gl_FragCoord.xy - uDisc * 0.5) / (min(uDisc.x, uDisc.y) * 0.5);
        vec3 ball = vec3(disc, sqrt(max(0.0, 1.0 - dot(disc, disc))));
        float facing = clamp(dot(n, normalize(vView)), 0.0, 1.0);
        facing = mix(facing, ball.z, uNear);
        n = normalize(mix(n, ball, uNear));
        float lit = dot(n, normalize(vec3(-0.5, 0.62, 0.62)));
        float light = smoothstep(-0.55, 0.95, lit);

        float mask = texture2D(uLand, vUv).r;
        float w = max(fwidth(mask), 0.004);
        float land = smoothstep(0.5 - w, 0.5 + w, mask) * uShow;
        float shore = (1.0 - smoothstep(0.0, 0.46, abs(mask - 0.5))) * uShow;

        float relief = texture2D(uRelief, vUv).r;
        float shadow = clamp((0.81 - relief) * 2.1, 0.0, 1.0);
        float glint = clamp((relief - 0.81) * 2.4, 0.0, 1.0);

        vec3 ocean = mix(uOceanDeep, uOceanLit, light);
        ocean = mix(ocean, uCoast, shore * 0.2 * (1.0 - land));
        vec3 ground = mix(uLandColor, uReliefColor, shadow * 0.85);
        ground += glint * mix(0.04, 0.22, uDark);
        ground *= mix(mix(0.74, 0.42, uDark), 1.0, light);
        vec3 color = mix(ocean, ground, land);
        color = mix(color, uCoast, shore * land * 0.35);

        float rim = pow(1.0 - facing, 3.2);
        float rimLight = mix(0.55, 0.34 * smoothstep(-0.2, 0.9, lit), uDark);
        gl_FragColor = vec4(mix(color, uRim, rim * rimLight), 1.0);
      }
    `,
  });
  const sphere = new Mesh(new SphereGeometry(1, 192, 128), material);
  // The sphere's own map starts at -x; the pins put longitude 0 on +z.
  sphere.rotation.y = -Math.PI / 2;
  globe.add(sphere);

  // A thin band of air outside the rim.
  const airColor = { value: new Color() };
  const airMaterial = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: BackSide,
    uniforms: { uColor: airColor },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float facing = abs(dot(normalize(vNormal), normalize(vView)));
        float lit = 0.35 + 0.65 * smoothstep(-0.5, 0.8, dot(vNormal, normalize(vec3(-0.5, 0.62, 0.62))));
        gl_FragColor = vec4(uColor, pow(smoothstep(0.0, 0.26, facing), 1.6) * 0.34 * lit);
      }
    `,
  });
  const air = new Mesh(new SphereGeometry(1.035, 96, 64), airMaterial);
  air.renderOrder = -1;
  scene.add(air);

  function setDark(dark: boolean) {
    const palette = dark ? PALETTE.dark : PALETTE.light;
    // Colours go straight to the screen, so they match the CSS.
    for (const key of Object.keys(colors) as (keyof typeof colors)[])
      colors[key].value.setStyle(palette[key], NoColorSpace);
    airColor.value.setStyle(palette.air, NoColorSpace);
    uniforms.uDark.value = dark ? 1 : 0;
    requestRender();
  }

  // --- view ----------------------------------------------------------------
  const view: View = { ...OVERVIEW };
  if (!reducedMotion) view.lon -= 50;
  let introduced = reducedMotion;
  let flight: {
    from: View;
    to: View;
    lift: number;
    start: number;
    duration: number;
  } | null = null;
  let zoomTarget: number | null = null;
  const velocity = { lon: 0, lat: 0 };
  let size = { width: 1, height: 1 };

  function fly(to: View, instant = false) {
    introduced = true;
    const turn = ((((to.lon - view.lon) % 360) + 540) % 360) - 180;
    const target = { ...to, lon: view.lon + turn };
    velocity.lon = velocity.lat = 0;
    zoomTarget = null;
    if (instant || reducedMotion) {
      Object.assign(view, target);
      flight = null;
    } else {
      const angle = toVector(view.lon, view.lat).angleTo(
        toVector(to.lon, to.lat),
      );
      flight = {
        from: { ...view },
        to: target,
        // Rise on the way, so far cities are reached over the curve.
        lift: clamp(angle * 1.1, 0, 1.6),
        start: performance.now(),
        duration: clamp(700 + angle * 900, 700, 1900),
      };
    }
    requestRender();
  }

  const pinById = new Map(pins.map((pin) => [pin.id, pin]));

  function flyTo(id: string, altitude = 1.1, instant = false) {
    const pin = pinById.get(id);
    if (!pin) return;
    const [lon, lat] = pin.coordinates;
    fly({ lon, lat, altitude }, instant);
  }

  function frameAll(ids: string[]) {
    const points = ids
      .map((id) => pinById.get(id))
      .filter((pin): pin is Pin => Boolean(pin))
      .map((pin) => toVector(...pin.coordinates));
    if (!points.length) return;
    const middle = points
      .reduce((sum, point) => sum.add(point), new Vector3())
      .normalize();
    const reach = Math.max(...points.map((point) => point.angleTo(middle)));
    fly({
      lon: Math.atan2(middle.x, middle.z) / DEG,
      lat: Math.asin(middle.y) / DEG,
      altitude: clamp(
        (reach * 1.9) / Math.tan((FOV * DEG) / 2),
        ALT_MIN,
        Math.max(ALT_MIN, view.altitude * 0.5),
      ),
    });
  }

  function zoomBy(factor: number) {
    introduced = true;
    flight = null;
    zoomTarget = clamp(
      (zoomTarget ?? view.altitude) / factor,
      ALT_MIN,
      ALT_MAX,
    );
    if (reducedMotion) {
      view.altitude = zoomTarget;
      zoomTarget = null;
    }
    requestRender();
  }

  // --- pointer -------------------------------------------------------------
  const pointers = new Map<number, { x: number; y: number }>();
  let pinch = 0;
  let last = { x: 0, y: 0, time: 0 };
  let start = { x: 0, y: 0 };
  let moved = false;

  /** Degrees of turn per pixel, so the ground stays under the pointer. */
  const degreesPerPixel = () =>
    (Math.tan((FOV * DEG) / 2) * view.altitude) /
    (Math.min(size.width, size.height) / 2) /
    DEG;

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    velocity.lon = velocity.lat = 0;
    if (pointers.size === 1) {
      start = { x: event.clientX, y: event.clientY };
      last = { ...start, time: performance.now() };
      moved = false;
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
  }

  function onPointerMove(event: PointerEvent) {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const spread = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch > 0 && spread > 0) {
        flight = null;
        zoomTarget = null;
        view.altitude = clamp(
          (view.altitude * pinch) / spread,
          ALT_MIN,
          ALT_MAX,
        );
        moved = true;
        requestRender();
      }
      pinch = spread;
      return;
    }
    if (
      !moved &&
      Math.hypot(event.clientX - start.x, event.clientY - start.y) < 5
    )
      return;
    if (!moved) {
      moved = true;
      flight = null;
      zoomTarget = null;
      surface.setPointerCapture(event.pointerId);
      surface.dataset.dragging = "true";
    }
    const now = performance.now();
    const dt = Math.max(1, now - last.time) / 1000;
    const scale = degreesPerPixel();
    const dLon =
      (-(event.clientX - last.x) * scale) /
      Math.max(0.35, Math.cos(view.lat * DEG));
    const dLat = (event.clientY - last.y) * scale;
    view.lon += dLon;
    view.lat = clamp(view.lat + dLat, -80, 80);
    velocity.lon = velocity.lon * 0.6 + (dLon / dt) * 0.4;
    velocity.lat = velocity.lat * 0.6 + (dLat / dt) * 0.4;
    last = { x: event.clientX, y: event.clientY, time: now };
    requestRender();
  }

  function onPointerUp(event: PointerEvent) {
    if (!pointers.delete(event.pointerId)) return;
    pinch = 0;
    if (pointers.size) {
      const [rest] = [...pointers.values()];
      last = { ...rest, time: performance.now() };
      return;
    }
    delete surface.dataset.dragging;
    if (performance.now() - last.time > 80 || reducedMotion)
      velocity.lon = velocity.lat = 0;
    requestRender();
  }

  // A drag that ends over a pin is not a click on it.
  function onClick(event: MouseEvent) {
    if (!moved) return;
    event.preventDefault();
    event.stopPropagation();
    moved = false;
  }

  function onWheel(event: WheelEvent) {
    // Zoomed all the way out, the wheel goes back to the page.
    const altitude = zoomTarget ?? view.altitude;
    if (event.deltaY > 0 && altitude >= ALT_MAX - 0.01) return;
    event.preventDefault();
    const step = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
    const rate = event.ctrlKey ? 0.01 : 0.0032;
    zoomBy(Math.exp(clamp(-step, -120, 120) * rate));
  }

  surface.addEventListener("pointerdown", onPointerDown);
  surface.addEventListener("pointermove", onPointerMove);
  surface.addEventListener("pointerup", onPointerUp);
  surface.addEventListener("pointercancel", onPointerUp);
  surface.addEventListener("click", onClick, true);
  surface.addEventListener("wheel", onWheel, { passive: false });

  // --- loop ----------------------------------------------------------------
  const vectors = pins.map((pin) => toVector(...pin.coordinates));
  const world = new Vector3();

  function requestRender() {
    if (active && !frame) frame = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    frame = 0;
    const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 1 / 60;
    previous = now;
    let moving = false;

    if (flight) {
      const { from, to } = flight;
      const t = clamp((now - flight.start) / flight.duration, 0, 1);
      const k = smooth(t);
      view.lon = from.lon + (to.lon - from.lon) * k;
      view.lat = from.lat + (to.lat - from.lat) * k;
      view.altitude = Math.min(
        ALT_MAX,
        from.altitude * Math.pow(to.altitude / from.altitude, k) +
          Math.sin(Math.PI * k) * flight.lift * 0.5,
      );
      if (t === 1) flight = null;
      moving = true;
    } else if (
      !pointers.size &&
      Math.hypot(velocity.lon, velocity.lat) > degreesPerPixel() * 4
    ) {
      view.lon += velocity.lon * dt;
      view.lat = clamp(view.lat + velocity.lat * dt, -80, 80);
      const decay = Math.exp(-dt * 4.2);
      velocity.lon *= decay;
      velocity.lat *= decay;
      moving = true;
    }

    if (zoomTarget !== null) {
      const gap = zoomTarget - view.altitude;
      if (Math.abs(gap) < 0.002) {
        view.altitude = zoomTarget;
        zoomTarget = null;
      } else {
        view.altitude += gap * (1 - Math.exp(-dt * 9));
        moving = true;
      }
    }

    if (loadedAt && uniforms.uShow.value < 1) {
      uniforms.uShow.value = reducedMotion
        ? 1
        : clamp((now - loadedAt) / 700, 0, 1);
      moving = true;
    }
    uniforms.uNear.value = 1 - clamp((view.altitude - 1.6) / 1.4, 0, 1);

    globe.rotation.set(view.lat * DEG, -view.lon * DEG, 0);
    camera.position.z = 1 + view.altitude;
    camera.updateMatrixWorld();
    globe.updateMatrixWorld();
    renderer.render(scene, camera);

    const horizon = 1 / camera.position.z + 0.03;
    options.onFrame(
      pins.map((pin, index) => {
        world.copy(vectors[index]).applyMatrix4(globe.matrixWorld);
        const inFront = world.z > horizon;
        world.project(camera);
        // Inside the round window the globe is seen through.
        const visible = inFront && Math.hypot(world.x, world.y) < 0.97;
        return {
          id: pin.id,
          x: ((world.x + 1) / 2) * size.width,
          y: ((1 - world.y) / 2) * size.height,
          visible,
        };
      }),
    );

    if (moving && active) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      previous = 0;
    }
  }

  setDark(options.dark);

  return {
    flyTo,
    frame: frameAll,
    zoomBy,
    overview: () => fly(OVERVIEW),
    setDark,
    setActive(next) {
      if (next === active) return;
      active = next;
      if (!active) {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = 0;
        return;
      }
      // The first time it is on screen, the globe turns to India.
      if (!introduced) fly(OVERVIEW);
      requestRender();
    },
    resize(width, height) {
      if (!width || !height) return;
      size = { width, height };
      renderer.setSize(width, height, false);
      renderer.getDrawingBufferSize(uniforms.uDisc.value);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      requestRender();
    },
    dispose() {
      active = false;
      cancelAnimationFrame(frame);
      surface.removeEventListener("pointerdown", onPointerDown);
      surface.removeEventListener("pointermove", onPointerMove);
      surface.removeEventListener("pointerup", onPointerUp);
      surface.removeEventListener("pointercancel", onPointerUp);
      surface.removeEventListener("click", onClick, true);
      surface.removeEventListener("wheel", onWheel);
      uniforms.uLand.value.dispose();
      uniforms.uRelief.value.dispose();
      sphere.geometry.dispose();
      material.dispose();
      air.geometry.dispose();
      airMaterial.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
