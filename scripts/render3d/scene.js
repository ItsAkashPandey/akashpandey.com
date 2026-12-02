// Clay models for the site's 3D icon family and the field-station renders.
// Loaded by scripts/render-3d-assets.mjs in a headless browser. Every model
// shares one camera angle, one light from the top left and one clay
// material set, so the icons read as a family.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const C = {
  clay: 0xeceff3,
  clay2: 0xd3d9e1,
  slate: 0x5a687e,
  ink: 0x262d3a,
  green: 0x2f9e6a,
  greenLight: 0x7fcb9b,
  panel: 0x34507a,
  soil: 0x8f7a68,
  glass: 0x1f6b4a,
};

const mat = (color, { rough = 0.58, metal = 0, opacity = 1 } = {}) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness: rough,
    metalness: metal,
    transparent: opacity < 1,
    opacity,
  });

const mesh = (geometry, material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};

const box = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 4, r);
const cyl = (rt, rb, h, s = 40) => new THREE.CylinderGeometry(rt, rb, h, s);

function lens(group, x, y, z, rotZ = Math.PI / 2, rotY = 0) {
  const barrel = mesh(
    cyl(0.1, 0.11, 0.14),
    mat(C.ink, { rough: 0.4 }),
    x,
    y,
    z,
  );
  barrel.rotation.set(0, rotY, rotZ);
  group.add(barrel);
  const glassMesh = mesh(
    cyl(0.072, 0.072, 0.02),
    mat(C.glass, { rough: 0.12, metal: 0.4 }),
    x,
    y,
    z,
  );
  glassMesh.rotation.set(0, rotY, rotZ);
  const dir = new THREE.Vector3(0, 1, 0).applyEuler(glassMesh.rotation);
  glassMesh.position.addScaledVector(dir, -0.075);
  group.add(glassMesh);
}

export const models = {
  phenocam() {
    const g = new THREE.Group();
    g.add(mesh(cyl(0.55, 0.6, 0.12), mat(C.clay2), 0, 0.06, 0));
    g.add(
      mesh(cyl(0.045, 0.055, 2.1), mat(C.slate, { rough: 0.45 }), 0, 1.1, 0),
    );
    g.add(
      mesh(
        box(0.62, 0.07, 0.07, 0.02),
        mat(C.slate, { rough: 0.45 }),
        0.26,
        2.05,
        0,
      ),
    );
    const housing = mesh(
      box(0.5, 0.32, 0.36, 0.07),
      mat(C.clay),
      0.58,
      1.92,
      0,
    );
    housing.rotation.z = -0.22;
    g.add(housing);
    const hood = mesh(
      box(0.6, 0.035, 0.44, 0.015),
      mat(C.green, { rough: 0.5 }),
      0.62,
      2.11,
      0,
    );
    hood.rotation.z = -0.22;
    g.add(hood);
    lens(g, 0.86, 1.84, 0, Math.PI / 2 - 0.22);
    const solar = mesh(
      box(0.42, 0.025, 0.32, 0.01),
      mat(C.panel, { rough: 0.32, metal: 0.25 }),
      -0.2,
      1.45,
      0,
    );
    solar.rotation.z = 0.55;
    g.add(solar);
    g.add(mesh(box(0.2, 0.26, 0.16, 0.03), mat(C.clay), 0.0, 0.8, 0.12));
    return g;
  },

  satellite() {
    const g = new THREE.Group();
    g.add(mesh(box(0.62, 0.74, 0.62, 0.08), mat(C.clay), 0, 0, 0));
    g.add(
      mesh(
        box(0.66, 0.1, 0.66, 0.03),
        mat(C.green, { rough: 0.5 }),
        0,
        0.18,
        0,
      ),
    );
    for (const side of [-1, 1]) {
      const strut = mesh(
        cyl(0.03, 0.03, 0.34),
        mat(C.slate),
        side * 0.47,
        0,
        0,
      );
      strut.rotation.z = Math.PI / 2;
      g.add(strut);
      const panel = mesh(
        box(1.05, 0.035, 0.56, 0.015),
        mat(C.panel, { rough: 0.3, metal: 0.3 }),
        side * 1.16,
        0,
        0,
      );
      panel.rotation.x = 0.35;
      g.add(panel);
      for (let i = -1; i <= 1; i += 1) {
        const rib = mesh(
          box(0.02, 0.04, 0.58, 0.005),
          mat(C.clay2),
          side * 1.16 + i * 0.26,
          0,
          0,
        );
        rib.rotation.x = 0.35;
        g.add(rib);
      }
    }
    const dishShape = [];
    for (let i = 0; i <= 12; i += 1) {
      const t = i / 12;
      dishShape.push(new THREE.Vector2(t * 0.3, t * t * 0.12));
    }
    const dish = mesh(
      new THREE.LatheGeometry(dishShape, 40),
      mat(C.clay, { rough: 0.45 }),
      0,
      0.55,
      0,
    );
    dish.material.side = THREE.DoubleSide;
    g.add(dish);
    g.add(mesh(cyl(0.015, 0.015, 0.2), mat(C.slate), 0, 0.52, 0));
    lens(g, 0, -0.42, 0, Math.PI);
    return g;
  },

  drone() {
    const g = new THREE.Group();
    g.add(mesh(box(0.56, 0.18, 0.56, 0.08), mat(C.clay), 0, 0, 0));
    g.add(
      mesh(
        box(0.3, 0.05, 0.3, 0.02),
        mat(C.green, { rough: 0.45 }),
        0,
        0.105,
        0,
      ),
    );
    for (let i = 0; i < 4; i += 1) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      const arm = mesh(
        box(0.8, 0.06, 0.08, 0.025),
        mat(C.slate, { rough: 0.45 }),
        Math.cos(a) * 0.4,
        0,
        Math.sin(a) * 0.4,
      );
      arm.rotation.y = -a;
      g.add(arm);
      const mx = Math.cos(a) * 0.78;
      const mz = Math.sin(a) * 0.78;
      g.add(
        mesh(cyl(0.07, 0.08, 0.12), mat(C.ink, { rough: 0.4 }), mx, 0.06, mz),
      );
      g.add(
        mesh(
          cyl(0.3, 0.3, 0.012, 48),
          mat(C.clay2, { rough: 0.3, opacity: 0.72 }),
          mx,
          0.13,
          mz,
        ),
      );
    }
    for (const side of [-1, 1]) {
      g.add(
        mesh(
          box(0.035, 0.24, 0.035, 0.01),
          mat(C.slate),
          0.18 * side,
          -0.18,
          0.12,
        ),
      );
      g.add(
        mesh(
          box(0.035, 0.24, 0.035, 0.01),
          mat(C.slate),
          0.18 * side,
          -0.18,
          -0.12,
        ),
      );
      g.add(
        mesh(box(0.05, 0.035, 0.5, 0.015), mat(C.slate), 0.18 * side, -0.3, 0),
      );
    }
    g.add(
      mesh(
        new THREE.SphereGeometry(0.1, 32, 32),
        mat(C.ink, { rough: 0.35 }),
        0,
        -0.16,
        0.18,
      ),
    );
    const eye = mesh(
      cyl(0.05, 0.05, 0.02),
      mat(C.glass, { rough: 0.1, metal: 0.4 }),
      0,
      -0.16,
      0.28,
    );
    eye.rotation.x = Math.PI / 2;
    g.add(eye);
    return g;
  },

  sprout() {
    const g = new THREE.Group();
    const mound = mesh(
      new THREE.SphereGeometry(0.46, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2),
      mat(C.soil, { rough: 0.85 }),
      0,
      0,
      0,
    );
    mound.scale.set(1, 0.42, 1);
    g.add(mound);
    const stem = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.12, 0),
      new THREE.Vector3(0.02, 0.5, 0),
      new THREE.Vector3(-0.02, 0.95, 0),
    ]);
    g.add(mesh(new THREE.TubeGeometry(stem, 24, 0.035, 12), mat(C.green)));
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.bezierCurveTo(0.18, 0.12, 0.42, 0.14, 0.62, 0);
    leafShape.bezierCurveTo(0.42, -0.14, 0.18, -0.12, 0, 0);
    const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 4,
      curveSegments: 24,
    });
    // Both leaves turn their faces to the camera (yaw about 1.2 rad).
    const left = mesh(leafGeo, mat(C.green, { rough: 0.5 }), -0.02, 0.92, 0);
    left.rotation.set(0, 1.2, Math.PI - 0.62);
    left.scale.setScalar(1.05);
    g.add(left);
    const right = mesh(
      leafGeo,
      mat(C.greenLight, { rough: 0.5 }),
      -0.02,
      0.78,
      0,
    );
    right.rotation.set(0, 1.2, 0.5);
    g.add(right);
    return g;
  },

  papers() {
    const g = new THREE.Group();
    const sheet = (y, rot, color) => {
      const s = mesh(
        box(0.9, 0.025, 1.2, 0.012),
        mat(color, { rough: 0.7 }),
        0,
        y,
        0,
      );
      s.rotation.y = rot;
      g.add(s);
      return s;
    };
    sheet(0, 0.22, C.clay2);
    sheet(0.04, 0.08, C.clay);
    const top = sheet(0.08, -0.06, 0xf6f7f9);
    const pts = [];
    for (let i = 0; i <= 24; i += 1) {
      const t = i / 24;
      const v =
        1 / (1 + Math.exp(-12 * (t - 0.32))) -
        1 / (1 + Math.exp(-12 * (t - 0.78)));
      pts.push(new THREE.Vector3(-0.32 + t * 0.64, 0.11, -0.2 + v * 0.42));
    }
    const curve = mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.018, 10),
      mat(C.green, { rough: 0.45 }),
    );
    curve.rotation.y = -0.06;
    g.add(curve);
    for (let i = 0; i < 4; i += 1) {
      const line = mesh(
        box(0.5 - (i % 2) * 0.16, 0.012, 0.035, 0.006),
        mat(C.slate),
        -0.05 - (i % 2) * 0.08,
        0.1,
        -0.42 + i * 0.08,
      );
      line.rotation.y = -0.06;
      g.add(line);
    }
    top.rotation.y = -0.06;
    return g;
  },

  tripod() {
    const g = new THREE.Group();
    for (let i = 0; i < 3; i += 1) {
      const a = (i * Math.PI * 2) / 3 + 0.4;
      const leg = mesh(
        cyl(0.04, 0.025, 1.6),
        mat(C.slate, { rough: 0.45 }),
        Math.cos(a) * 0.32,
        0.72,
        Math.sin(a) * 0.32,
      );
      leg.lookAt(Math.cos(a) * 1.4, -2.4, Math.sin(a) * 1.4);
      leg.rotateX(Math.PI / 2);
      g.add(leg);
    }
    g.add(mesh(cyl(0.24, 0.26, 0.08), mat(C.clay2), 0, 1.48, 0));
    g.add(mesh(box(0.42, 0.42, 0.3, 0.06), mat(C.clay), 0, 1.76, 0));
    g.add(
      mesh(
        box(0.08, 0.3, 0.32, 0.03),
        mat(C.green, { rough: 0.45 }),
        0.24,
        1.82,
        0,
      ),
    );
    g.add(
      mesh(
        box(0.08, 0.3, 0.32, 0.03),
        mat(C.green, { rough: 0.45 }),
        -0.24,
        1.82,
        0,
      ),
    );
    lens(g, 0, 1.86, 0.2, Math.PI / 2, Math.PI / 2);
    return g;
  },

  globe() {
    const g = new THREE.Group();
    g.add(
      mesh(
        new THREE.SphereGeometry(0.7, 64, 48),
        mat(C.clay, { rough: 0.5 }),
        0,
        0.95,
        0,
      ),
    );
    const ringMat = mat(C.slate, { rough: 0.5 });
    for (const lat of [-0.45, 0, 0.45]) {
      const r = Math.cos(lat) * 0.705;
      const ring = mesh(
        new THREE.TorusGeometry(r, 0.012, 8, 80),
        ringMat,
        0,
        0.95 + Math.sin(lat) * 0.705,
        0,
      );
      ring.rotation.x = Math.PI / 2;
      g.add(ring);
    }
    for (const lon of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
      const ring = mesh(
        new THREE.TorusGeometry(0.705, 0.012, 8, 80),
        ringMat,
        0,
        0.95,
        0,
      );
      ring.rotation.y = lon;
      g.add(ring);
    }
    const stand = mesh(
      new THREE.TorusGeometry(0.82, 0.035, 12, 80, Math.PI),
      mat(C.slate, { rough: 0.4 }),
      0,
      0.95,
      0,
    );
    stand.rotation.z = Math.PI / 2;
    stand.rotation.y = 0.4;
    g.add(stand);
    g.add(mesh(cyl(0.05, 0.06, 0.22), mat(C.slate), 0, 0.08, 0));
    g.add(mesh(cyl(0.36, 0.42, 0.08), mat(C.clay2), 0, 0.02, 0));
    // a pin standing on the globe, at Roorkee's latitude
    const lat = (29.87 * Math.PI) / 180;
    const pinBase = new THREE.Vector3(
      Math.cos(lat) * 0.38,
      Math.sin(lat) * 0.7,
      Math.cos(lat) * 0.6,
    )
      .normalize()
      .multiplyScalar(0.7)
      .add(new THREE.Vector3(0, 0.95, 0));
    const pin = mesh(
      new THREE.SphereGeometry(0.09, 32, 32),
      mat(C.green, { rough: 0.4 }),
    );
    const dir = pinBase
      .clone()
      .sub(new THREE.Vector3(0, 0.95, 0))
      .normalize();
    pin.position.copy(pinBase).addScaledVector(dir, 0.2);
    g.add(pin);
    const stalk = mesh(cyl(0.015, 0.015, 0.2), mat(C.ink));
    stalk.position.copy(pinBase).addScaledVector(dir, 0.1);
    stalk.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    g.add(stalk);
    return g;
  },

  weather() {
    const g = new THREE.Group();
    g.add(mesh(cyl(0.5, 0.55, 0.1), mat(C.clay2), 0, 0.05, 0));
    g.add(
      mesh(cyl(0.04, 0.05, 2.0), mat(C.slate, { rough: 0.45 }), 0, 1.05, 0),
    );
    g.add(mesh(box(0.9, 0.05, 0.05, 0.02), mat(C.slate), 0, 1.9, 0));
    // anemometer cups
    const hub = new THREE.Group();
    hub.position.set(0.42, 2.06, 0);
    hub.add(mesh(cyl(0.025, 0.025, 0.24), mat(C.ink), 0, -0.08, 0));
    for (let i = 0; i < 3; i += 1) {
      const a = (i * Math.PI * 2) / 3;
      const arm = mesh(
        cyl(0.012, 0.012, 0.3),
        mat(C.ink),
        Math.cos(a) * 0.15,
        0.04,
        Math.sin(a) * 0.15,
      );
      arm.rotation.z = Math.PI / 2;
      arm.rotation.y = -a;
      hub.add(arm);
      const cup = mesh(
        new THREE.SphereGeometry(0.07, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        mat(C.green, { rough: 0.45 }),
        Math.cos(a) * 0.3,
        0.04,
        Math.sin(a) * 0.3,
      );
      cup.material.side = THREE.DoubleSide;
      cup.rotation.z = Math.PI / 2;
      cup.rotation.y = -a + Math.PI / 2;
      hub.add(cup);
    }
    g.add(hub);
    // vane
    const vane = new THREE.Group();
    vane.position.set(-0.42, 2.02, 0);
    vane.add(mesh(box(0.5, 0.02, 0.02, 0.005), mat(C.ink)));
    vane.add(mesh(box(0.02, 0.16, 0.14, 0.005), mat(C.clay), -0.22, 0, 0));
    const tip = mesh(
      new THREE.ConeGeometry(0.04, 0.1, 24),
      mat(C.ink),
      0.27,
      0,
      0,
    );
    tip.rotation.z = -Math.PI / 2;
    vane.add(tip);
    vane.rotation.y = 0.6;
    g.add(vane);
    // radiation shield
    for (let i = 0; i < 5; i += 1) {
      g.add(
        mesh(cyl(0.16, 0.2, 0.04), mat(C.clay), 0.12, 1.25 + i * 0.07, 0.16),
      );
    }
    g.add(mesh(box(0.26, 0.3, 0.14, 0.03), mat(C.clay), -0.05, 0.75, 0.12));
    return g;
  },
};

// ---------------------------------------------------------------- the field
function field(rows = 9, perRow = 16) {
  const g = new THREE.Group();
  const ground = mesh(
    cyl(2.4, 2.5, 0.16, 96),
    mat(C.soil, { rough: 0.9 }),
    0,
    -0.08,
    0,
  );
  g.add(ground);
  g.add(mesh(cyl(2.5, 2.55, 0.06, 96), mat(C.clay2), 0, -0.19, 0));
  const plant = new THREE.ConeGeometry(0.06, 0.46, 6);
  const count = rows * perRow;
  const inst = new THREE.InstancedMesh(
    plant,
    mat(C.green, { rough: 0.6 }),
    count,
  );
  inst.castShadow = true;
  inst.receiveShadow = true;
  const m = new THREE.Matrix4();
  let n = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let p = 0; p < perRow; p += 1) {
      const x = -1.6 + (p / (perRow - 1)) * 3.2;
      const z = -1.6 + (r / (rows - 1)) * 3.2;
      if (x * x + z * z > 2.15 * 2.15) continue;
      const h = 0.8 + ((r * 7 + p * 13) % 5) * 0.08;
      m.compose(
        new THREE.Vector3(x, 0.16 * h, z),
        new THREE.Quaternion(),
        new THREE.Vector3(1, h, 1),
      );
      inst.setMatrixAt(n, m);
      n += 1;
    }
  }
  inst.count = n;
  g.add(inst);
  return g;
}

export function station() {
  const g = new THREE.Group();
  g.add(field());
  const cam = models.phenocam();
  cam.scale.setScalar(0.95);
  cam.position.set(-1.2, 0, 0.95);
  cam.rotation.y = -0.6;
  g.add(cam);
  const wx = models.weather();
  wx.scale.setScalar(0.78);
  wx.position.set(1.25, 0, -0.85);
  g.add(wx);
  const drone = models.drone();
  drone.scale.setScalar(0.5);
  drone.position.set(0.5, 1.5, 0.6);
  drone.rotation.y = 0.5;
  drone.name = "drone";
  g.add(drone);
  return g;
}

// ------------------------------------------------------------------ stage
export function stage(size, { shadows = true } = {}) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.setSize(size[0], size[1]);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const key = new THREE.DirectionalLight(0xffffff, 2.3);
  key.position.set(-4, 6.5, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 6;
  key.shadow.bias = -0.0004;
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  scene.add(key);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb6bfcc, 0.55));
  const rim = new THREE.DirectionalLight(0xdde8ff, 0.7);
  rim.position.set(4, 2.5, -4);
  scene.add(rim);

  const camera = new THREE.PerspectiveCamera(26, size[0] / size[1], 0.1, 100);
  return { THREE, renderer, scene, camera, key };
}

/** Centre a group and scale it to a unit bounding sphere. */
export function fit(group, radius = 1) {
  const bounds = new THREE.Box3().setFromObject(group);
  const sphere = bounds.getBoundingSphere(new THREE.Sphere());
  group.position.sub(sphere.center.multiplyScalar(radius / sphere.radius));
  group.scale.multiplyScalar(radius / sphere.radius);
  const wrapper = new THREE.Group();
  wrapper.add(group);
  return wrapper;
}

// ------------------------------------------------------------ skill tools
// One clay model per instrument on the skills page, and a clay tile with the
// product's own mark for each piece of software. Same camera, light and
// materials as the icons above.

/** Three legs from a head plate at `top` down to the ground. */
function tripodLegs(g, top = 1.3, spread = 0.5) {
  for (let i = 0; i < 3; i += 1) {
    const a = (i * Math.PI * 2) / 3 + 0.4;
    const foot = new THREE.Vector3(Math.cos(a) * spread, 0, Math.sin(a) * spread);
    const head = new THREE.Vector3(Math.cos(a) * 0.08, top, Math.sin(a) * 0.08);
    const length = foot.distanceTo(head);
    const leg = mesh(cyl(0.032, 0.022, length), mat(C.slate, { rough: 0.45 }));
    leg.position.copy(head).add(foot).multiplyScalar(0.5);
    leg.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      head.clone().sub(foot).normalize(),
    );
    g.add(leg);
  }
  g.add(mesh(cyl(0.16, 0.18, 0.06), mat(C.clay2), 0, top + 0.03, 0));
}

/** A survey pole with its point on the ground. */
function pole(g, height = 1.6) {
  g.add(mesh(cyl(0.028, 0.028, height), mat(C.clay2, { rough: 0.4 }), 0, height / 2, 0));
  g.add(mesh(new THREE.ConeGeometry(0.028, 0.08, 16), mat(C.ink), 0, -0.04, 0).rotateX(Math.PI));
  return height;
}

/** A multirotor: `arms` arms, a body, rotors, and optional landing legs. */
function multirotor({ arms = 4, reach = 0.78, body, top, legs = true, extra }) {
  const g = new THREE.Group();
  g.add(body);
  if (top) g.add(top);
  for (let i = 0; i < arms; i += 1) {
    const a = Math.PI / arms + (i * Math.PI * 2) / arms;
    const arm = mesh(
      box(reach, 0.05, 0.07, 0.022),
      mat(C.slate, { rough: 0.45 }),
      (Math.cos(a) * reach) / 2,
      0,
      (Math.sin(a) * reach) / 2,
    );
    arm.rotation.y = -a;
    g.add(arm);
    const mx = Math.cos(a) * reach;
    const mz = Math.sin(a) * reach;
    g.add(mesh(cyl(0.06, 0.07, 0.11), mat(C.ink, { rough: 0.4 }), mx, 0.06, mz));
    g.add(
      mesh(cyl(0.27, 0.27, 0.012, 48), mat(C.clay2, { rough: 0.3, opacity: 0.72 }), mx, 0.125, mz),
    );
  }
  if (legs) {
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        const leg = mesh(box(0.03, 0.3, 0.03, 0.01), mat(C.slate), 0.2 * side, -0.2, 0.13 * end);
        leg.rotation.z = side * 0.18;
        g.add(leg);
      }
      g.add(mesh(box(0.045, 0.035, 0.46, 0.015), mat(C.slate), 0.25 * side, -0.35, 0));
    }
  }
  if (extra) extra(g);
  return g;
}

export const tools = {
  ideaforge() {
    // Mapping quadcopter with a smooth shell and belly skids.
    const shell = mesh(new THREE.SphereGeometry(0.3, 48, 24), mat(C.clay), 0, 0.02, 0);
    shell.scale.set(1.25, 0.5, 1);
    const stripe = mesh(cyl(0.2, 0.24, 0.05), mat(C.green, { rough: 0.45 }), 0, 0.15, 0);
    return multirotor({
      body: shell,
      top: stripe,
      legs: false,
      extra(g) {
        const cam = mesh(new THREE.SphereGeometry(0.09, 32, 16), mat(C.ink, { rough: 0.35 }), 0, -0.14, 0.12);
        g.add(cam);
      },
    });
  },

  dji() {
    // Matrice 100: dark frame, two antennas, tall landing gear.
    const body = mesh(box(0.42, 0.16, 0.42, 0.05), mat(C.ink, { rough: 0.45 }), 0, 0, 0);
    const top = mesh(box(0.3, 0.06, 0.3, 0.03), mat(C.slate), 0, 0.11, 0);
    return multirotor({
      reach: 0.82,
      body,
      top,
      extra(g) {
        for (const side of [-1, 1]) {
          const ant = mesh(cyl(0.012, 0.012, 0.28), mat(C.clay2), 0.1 * side, 0.26, -0.12);
          ant.rotation.x = -0.25;
          g.add(ant);
        }
        g.add(mesh(box(0.16, 0.12, 0.12, 0.03), mat(C.clay), 0, -0.14, 0.14));
        lens(g, 0, -0.14, 0.22, Math.PI / 2, Math.PI / 2);
      },
    });
  },

  agridrone() {
    // Spraying hexacopter: a tank under the body and a spray bar.
    const body = mesh(box(0.46, 0.16, 0.46, 0.06), mat(C.clay), 0, 0, 0);
    const top = mesh(cyl(0.18, 0.22, 0.06, 6), mat(C.green, { rough: 0.45 }), 0, 0.11, 0);
    return multirotor({
      arms: 6,
      reach: 0.86,
      body,
      top,
      extra(g) {
        g.add(mesh(box(0.34, 0.26, 0.3, 0.08), mat(C.greenLight, { rough: 0.35, opacity: 0.9 }), 0, -0.22, 0));
        g.add(mesh(box(1.1, 0.03, 0.03, 0.01), mat(C.slate), 0, -0.4, 0.18));
        for (const x of [-0.5, -0.17, 0.17, 0.5]) {
          g.add(mesh(new THREE.ConeGeometry(0.03, 0.06, 16), mat(C.ink), x, -0.44, 0.18).rotateX(Math.PI));
        }
      },
    });
  },

  trinity() {
    // Trinity F90+: one long fuselage, a straight high wing, two booms with
    // four lift rotors, and a V tail. Nose along +z.
    const g = new THREE.Group();
    const fuselage = mesh(new THREE.SphereGeometry(0.17, 48, 24), mat(C.clay), 0, 0.1, 0);
    fuselage.scale.set(0.95, 0.85, 4.6);
    g.add(fuselage);
    g.add(mesh(new THREE.SphereGeometry(0.09, 32, 16), mat(C.ink, { rough: 0.4 }), 0, 0.09, 0.74));
    g.add(mesh(box(0.2, 0.05, 0.4, 0.02), mat(C.green, { rough: 0.45 }), 0, 0.26, 0.05));
    // Wing: two halves, swept slightly back.
    for (const side of [-1, 1]) {
      const half = mesh(box(1.05, 0.045, 0.3, 0.022), mat(C.clay), 0.58 * side, 0.12, -0.02);
      half.rotation.y = -side * 0.1;
      g.add(half);
      g.add(mesh(box(0.28, 0.048, 0.1, 0.02), mat(C.green, { rough: 0.45 }), 1.02 * side, 0.12, -0.1));
      // Boom under the wing with a lift rotor at each end.
      const boom = mesh(cyl(0.022, 0.022, 0.95), mat(C.slate), 0.46 * side, 0.1, 0);
      boom.rotation.x = Math.PI / 2;
      g.add(boom);
      for (const z of [-0.45, 0.45]) {
        g.add(mesh(cyl(0.045, 0.055, 0.07), mat(C.ink), 0.46 * side, 0.16, z));
        g.add(mesh(cyl(0.2, 0.2, 0.01, 40), mat(C.clay2, { rough: 0.3, opacity: 0.72 }), 0.46 * side, 0.205, z));
      }
      // V tail.
      const fin = mesh(box(0.02, 0.26, 0.15, 0.01), mat(C.green, { rough: 0.45 }), 0.1 * side, 0.26, -0.72);
      fin.rotation.z = side * 0.55;
      g.add(fin);
    }
    // Pusher propeller at the tail.
    g.add(mesh(cyl(0.2, 0.2, 0.01, 40), mat(C.clay2, { rough: 0.3, opacity: 0.6 }), 0, 0.1, -0.8).rotateX(Math.PI / 2));
    g.rotation.y = 0.35;
    return g;
  },

  phenocam() {
    return models.phenocam();
  },

  aws() {
    return models.weather();
  },

  spectroradiometer() {
    // A handheld field spectroradiometer (SVC type): an upright slab with an
    // oval label, a carry loop on top and the fore-optic underneath.
    const g = new THREE.Group();
    g.add(mesh(box(0.56, 0.86, 0.22, 0.07), mat(C.clay), 0, 0.5, 0));
    g.add(mesh(box(0.5, 0.05, 0.24, 0.02), mat(C.slate, { rough: 0.45 }), 0, 0.93, 0));
    const label = mesh(new THREE.SphereGeometry(0.1, 32, 16), mat(C.green, { rough: 0.45 }), 0, 0.58, 0.11);
    label.scale.set(1.5, 0.7, 0.12);
    g.add(label);
    const loop = mesh(new THREE.TorusGeometry(0.1, 0.022, 14, 28, Math.PI), mat(C.slate), 0, 0.96, 0);
    g.add(loop);
    // Side strap.
    const strap = mesh(box(0.03, 0.5, 0.2, 0.012), mat(C.ink, { rough: 0.5 }), 0.29, 0.5, 0);
    g.add(strap);
    // Fore-optic.
    g.add(mesh(cyl(0.07, 0.07, 0.2), mat(C.ink, { rough: 0.4 }), 0, 0.02, 0));
    g.add(mesh(cyl(0.05, 0.05, 0.04), mat(C.glass, { rough: 0.1, metal: 0.5 }), 0, -0.1, 0));
    g.rotation.y = 0.5;
    return g;
  },

  tls() {
    // FARO terrestrial laser scanner: base, two towers and a spinning mirror.
    const g = new THREE.Group();
    tripodLegs(g, 1.0, 0.48);
    g.add(mesh(box(0.46, 0.18, 0.34, 0.05), mat(C.clay), 0, 1.15, 0));
    for (const side of [-1, 1]) {
      g.add(mesh(box(0.13, 0.42, 0.32, 0.05), mat(C.clay), 0.17 * side, 1.45, 0));
    }
    const mirror = mesh(cyl(0.11, 0.11, 0.2, 40), mat(C.glass, { rough: 0.1, metal: 0.5 }), 0, 1.45, 0);
    mirror.rotation.z = Math.PI / 2;
    g.add(mirror);
    g.add(mesh(box(0.36, 0.04, 0.34, 0.015), mat(C.green, { rough: 0.45 }), 0, 1.24, 0));
    return g;
  },

  trimble() {
    // Trimble DA2: a small receiver on the pole and the phone that runs it.
    const g = new THREE.Group();
    const h = pole(g, 1.6);
    g.add(mesh(cyl(0.2, 0.22, 0.08, 48), mat(C.ink, { rough: 0.45 }), 0, h + 0.04, 0));
    const dome = mesh(new THREE.SphereGeometry(0.19, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.clay), 0, h + 0.08, 0);
    dome.scale.y = 0.45;
    g.add(dome);
    g.add(mesh(box(0.08, 0.06, 0.08, 0.02), mat(C.slate), 0, 1.0, 0.06));
    const phone = mesh(box(0.3, 0.52, 0.04, 0.04), mat(C.ink, { rough: 0.35 }), 0, 1.0, 0.13);
    g.add(phone);
    g.add(mesh(box(0.26, 0.46, 0.005, 0.02), mat(C.green, { rough: 0.3 }), 0, 1.0, 0.152));
    return g;
  },

  emlid() {
    // Emlid Reach: a compact receiver with its own antenna on the pole.
    const g = new THREE.Group();
    const h = pole(g, 1.5);
    g.add(mesh(cyl(0.22, 0.24, 0.32, 48), mat(C.ink, { rough: 0.45 }), 0, h + 0.16, 0));
    const cap = mesh(new THREE.SphereGeometry(0.22, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.clay2), 0, h + 0.32, 0);
    cap.scale.y = 0.4;
    g.add(cap);
    g.add(mesh(box(0.12, 0.05, 0.02, 0.01), mat(C.greenLight, { rough: 0.3 }), 0, h + 0.18, 0.235));
    return g;
  },

  sokkia() {
    // Sokkia GRX2: a domed GNSS antenna with a coloured band.
    const g = new THREE.Group();
    const h = pole(g, 1.5);
    g.add(mesh(cyl(0.26, 0.24, 0.16, 48), mat(C.green, { rough: 0.45 }), 0, h + 0.08, 0));
    const dome = mesh(new THREE.SphereGeometry(0.26, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.clay), 0, h + 0.16, 0);
    dome.scale.y = 0.7;
    g.add(dome);
    return g;
  },

  ts() {
    return models.tripod();
  },

  theodolite() {
    // Analytical theodolite: tribrach, horizontal circle, standards, telescope.
    const g = new THREE.Group();
    tripodLegs(g, 1.1, 0.46);
    g.add(mesh(cyl(0.2, 0.22, 0.08), mat(C.slate), 0, 1.18, 0));
    g.add(mesh(cyl(0.24, 0.24, 0.06, 48), mat(C.clay), 0, 1.25, 0));
    for (const side of [-1, 1]) {
      g.add(mesh(box(0.07, 0.38, 0.16, 0.03), mat(C.clay2), 0.18 * side, 1.47, 0));
    }
    const scope = mesh(cyl(0.065, 0.08, 0.52, 32), mat(C.slate, { rough: 0.4 }), 0, 1.56, 0.02);
    scope.rotation.x = Math.PI / 2 - 0.12;
    g.add(scope);
    lens(g, 0, 1.59, 0.28, Math.PI / 2, Math.PI / 2);
    const circle = mesh(cyl(0.15, 0.15, 0.03, 48), mat(C.green, { rough: 0.45 }), 0.24, 1.56, 0);
    circle.rotation.z = Math.PI / 2;
    g.add(circle);
    return g;
  },

  digitallevel() {
    // Digital level: a long horizontal body sighting a staff.
    const g = new THREE.Group();
    tripodLegs(g, 1.1, 0.46);
    g.add(mesh(cyl(0.16, 0.18, 0.06), mat(C.slate), 0, 1.17, 0));
    g.add(mesh(box(0.3, 0.26, 0.66, 0.07), mat(C.clay), 0, 1.34, 0));
    g.add(mesh(box(0.24, 0.05, 0.5, 0.02), mat(C.green, { rough: 0.45 }), 0, 1.49, 0));
    lens(g, 0, 1.34, 0.36, Math.PI / 2, Math.PI / 2);
    g.add(mesh(box(0.2, 0.14, 0.02, 0.02), mat(C.ink, { rough: 0.3 }), 0, 1.36, -0.34));
    return g;
  },
};

/**
 * A clay tile with a product's own mark printed on its face, for software.
 * `url` is the mark's image; resolves once the texture has loaded.
 */
export async function logoTile(url, { tile = C.clay } = {}) {
  const texture = await new THREE.TextureLoader().loadAsync(url);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const g = new THREE.Group();
  // A brand-coloured tile is glazed (smoother); the plain clay one stays matte.
  const rough = tile === C.clay ? 0.5 : 0.34;
  g.add(mesh(box(1.2, 1.2, 0.22, 0.2), mat(tile, { rough }), 0, 0.6, 0));
  const aspect = texture.image.width / texture.image.height;
  const w = aspect >= 1 ? 0.82 : 0.82 * aspect;
  const h = aspect >= 1 ? 0.82 / aspect : 0.82;
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({
      map: texture,
      transparent: true,
      roughness: 0.55,
    }),
  );
  face.position.set(0, 0.6, 0.111);
  g.add(face);
  g.rotation.y = 0.95;
  g.rotation.x = -0.08;
  return g;
}
