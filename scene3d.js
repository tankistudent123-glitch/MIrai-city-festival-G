import * as THREE from "three";

const UNIT = 0.025;
const WORLD_LENGTH = 4100 * UNIT;
function material(color, extras = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.58, metalness: 0.24, ...extras });
}

function box(parent, width, height, depth, color, x, y, z, extras = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material(color, extras));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function sphere(parent, radius, color, x, y, z, scale = [1, 1, 1], extras = {}) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), material(color, extras));
  mesh.position.set(x, y, z);
  mesh.scale.set(...scale);
  parent.add(mesh);
  return mesh;
}

function registerLandmarkCollision(solidRects, cameraBlockers, x, z, halfWidth, halfDepth, object) {
  solidRects.push({ x, z, halfWidth, halfDepth });
  cameraBlockers.push(object);
}

function createMainHeroModel() {
  const root = new THREE.Group();
  const skin = material(0xe8b99e, { roughness: 0.82 });
  const hair = material(0x26334a, { roughness: 0.58, metalness: 0.04 });
  const hairShade = material(0x43516b, { roughness: 0.62, metalness: 0.03 });
  const jacket = material(0x17394b, { roughness: 0.62, metalness: 0.12 });
  const jacketBlue = material(0x28647a, { roughness: 0.5, metalness: 0.18 });
  const collar = material(0x102536, { roughness: 0.55, metalness: 0.16 });
  const pants = material(0x202d43, { roughness: 0.72, metalness: 0.1 });
  const blueEye = material(0x5b9bb0, { roughness: 0.3, metalness: 0.12 });
  const pinkEye = material(0x5b9bb0, { roughness: 0.3, metalness: 0.12 });
  const pupil = material(0x263347, { roughness: 0.28 });
  const glow = material(0x9deaff, { emissive: 0x48bfff, emissiveIntensity: 2.5, metalness: 0.42, roughness: 0.2 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.68, 4, 10), jacket);
  body.position.y = 1.02;
  root.add(body);
  box(root, 0.31, 0.59, 0.08, jacketBlue, 0, 1.1, 0.214, { roughness: 0.43, metalness: 0.35 });
  box(root, 0.055, 0.47, 0.035, glow, 0, 1.15, 0.263, { emissive: 0x4bd5ff, emissiveIntensity: 0.85 });
  const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.27, 0.34, 10, 1), jacket);
  hem.position.y = 0.62;
  hem.rotation.y = Math.PI / 8;
  root.add(hem);
  box(root, 0.48, 0.19, 0.31, jacket, 0, 1.39, 0.015, { roughness: 0.52, metalness: 0.2 });
  const leftCollar = box(root, 0.13, 0.3, 0.24, collar, -0.19, 1.49, 0.16);
  leftCollar.rotation.z = 0.12;
  const rightCollar = box(root, 0.13, 0.3, 0.24, collar, 0.19, 1.49, 0.16);
  rightCollar.rotation.z = -0.12;
  box(root, 0.24, 0.24, 0.2, collar, 0, 1.49, 0.12);
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), jacketBlue);
    shoulder.position.set(side * 0.24, 1.3, 0);
    shoulder.scale.set(1.05, 0.8, 0.96);
    root.add(shoulder);
  }

  const legs = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.14, 0.45, 0);
    const legMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.31, 3, 8), pants);
    legMesh.position.y = -0.19;
    leg.add(legMesh);
    box(leg, 0.19, 0.13, 0.31, 0x080d19, 0, -0.39, 0.055, { roughness: 0.42, metalness: 0.32 });
    root.add(leg);
    legs.push(leg);
  }

  const arms = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * 0.34, 1.29, 0.02);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.34, 3, 8), jacket);
    sleeve.position.y = -0.18;
    sleeve.rotation.z = side * -0.16;
    arm.add(sleeve);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.12, 0.14, 8), jacketBlue);
    cuff.position.y = -0.37;
    arm.add(cuff);
    sphere(arm, 0.09, skin, 0, -0.44, 0.04, [0.92, 1, 0.85]);
    root.add(arm);
    arms.push(arm);
  }

  const head = sphere(root, 0.286, skin, 0, 1.91, 0.015, [0.92, 1.08, 0.88]);
  head.castShadow = true;
  sphere(root, 0.22, skin, 0, 1.77, 0.07, [0.76, 0.58, 0.76]);
  sphere(root, 0.305, hair, 0, 2.045, -0.025, [1.08, 0.86, 1.02]);
  sphere(root, 0.19, hairShade, 0, 2.02, -0.13, [1.2, 0.72, 0.95]);
  const makeHairLock = (length, width, bend) => {
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const indices = [];
    const ringCount = 8;
    const sides = 9;
    for (let ring = 0; ring <= ringCount; ring += 1) {
      const t = ring / ringCount;
      const radius = width * (0.76 + Math.sin(t * Math.PI) * 0.14) * Math.pow(1 - t, 0.92) + 0.001;
      const centerX = bend * t * t;
      const centerZ = 0.055 * Math.sin(t * Math.PI) + 0.04 * t * t;
      for (let side = 0; side < sides; side += 1) {
        const angle = side / sides * Math.PI * 2;
        vertices.push(centerX + Math.cos(angle) * radius, length * t, centerZ + Math.sin(angle) * radius * 0.72);
      }
    }
    for (let ring = 0; ring < ringCount; ring += 1) {
      for (let side = 0; side < sides; side += 1) {
        const first = ring * sides + side;
        const next = ring * sides + (side + 1) % sides;
        const lowerFirst = (ring + 1) * sides + side;
        const lowerNext = (ring + 1) * sides + (side + 1) % sides;
        indices.push(first, lowerFirst, next, next, lowerFirst, lowerNext);
      }
    }
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  };
  const spike = (x, y, z, direction, length, width, tint = false, bend = 0) => {
    const mesh = new THREE.Mesh(makeHairLock(length, width, bend), tint ? hairShade : hair);
    const vector = new THREE.Vector3(...direction).normalize();
    mesh.position.set(x, y, z);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vector);
    mesh.castShadow = true;
    root.add(mesh);
  };
  for (let index = 0; index < 7; index += 1) {
    const angle = index * 2.399;
    const spread = 0.11 + (index % 3) * 0.025;
    const x = Math.cos(angle) * spread;
    const z = Math.sin(angle) * spread;
    const length = 0.28 + ((index * 7) % 3) * 0.045;
    spike(x, 2.015 + Math.sin(angle * 2) * 0.025, z, [0.22 + Math.cos(angle) * 0.18, 0.92, Math.sin(angle) * 0.2], length, 0.13 + (index % 2) * 0.015, index % 3 === 0, 0.08);
  }
  spike(-0.13, 2.13, 0.1, [0.18, -0.95, 0.18], 0.29, 0.13, false, 0.06);
  spike(0.02, 2.15, 0.13, [0.08, -1, 0.15], 0.3, 0.13, true, 0.08);
  spike(0.16, 2.12, 0.08, [0.27, -0.92, 0.12], 0.25, 0.12, false, 0.1);
  sphere(root, 0.068, skin, -0.286, 1.85, 0.005, [0.72, 1.1, 0.6]);
  sphere(root, 0.068, skin, 0.286, 1.85, 0.005, [0.72, 1.1, 0.6]);
  box(root, 0.13, 0.025, 0.035, hairShade, -0.11, 2.005, 0.258).rotation.z = 0.08;
  box(root, 0.13, 0.025, 0.035, hairShade, 0.11, 2.005, 0.258).rotation.z = -0.08;
  sphere(root, 0.078, 0xf9f5ff, -0.11, 1.95, 0.258, [1.18, 0.62, 0.48]);
  sphere(root, 0.078, 0xf9f5ff, 0.11, 1.95, 0.258, [1.18, 0.62, 0.48]);
  sphere(root, 0.044, blueEye, -0.11, 1.95, 0.296, [0.94, 0.9, 0.65]);
  sphere(root, 0.044, pinkEye, 0.11, 1.95, 0.296, [0.94, 0.9, 0.65]);
  sphere(root, 0.027, pupil, -0.11, 1.95, 0.33, [0.88, 1, 0.55]);
  sphere(root, 0.027, pupil, 0.11, 1.95, 0.33, [0.88, 1, 0.55]);
  sphere(root, 0.016, 0xffffff, -0.129, 1.977, 0.35, [0.7, 0.7, 0.5]);
  sphere(root, 0.016, 0xffffff, 0.091, 1.977, 0.35, [0.7, 0.7, 0.5]);
  sphere(root, 0.028, 0xc98c91, 0, 1.83, 0.315, [0.62, 0.82, 0.52]);
  const mouth = box(root, 0.09, 0.018, 0.012, 0x9a5e63, 0, 1.735, 0.284, { roughness: 0.86 });
  mouth.rotation.z = -0.015;

  const sword = new THREE.Group();
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.035, -0.02);
  bladeShape.lineTo(0.04, -0.02);
  bladeShape.lineTo(0.055, 0.35);
  bladeShape.quadraticCurveTo(0.18, 0.57, 0.14, 0.91);
  bladeShape.quadraticCurveTo(0.02, 0.78, -0.025, 0.55);
  bladeShape.lineTo(-0.035, -0.02);
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(bladeShape, { depth: 0.035, bevelEnabled: true, bevelSegments: 1, steps: 1, bevelSize: 0.012, bevelThickness: 0.012 }), material(0xc8e3e8, { roughness: 0.28, metalness: 0.72, emissive: 0x1c5261, emissiveIntensity: 0.35 }));
  blade.position.set(-0.018, 0.02, -0.015);
  sword.add(blade);
  const guard = box(sword, 0.28, 0.065, 0.1, 0x9a71ff, 0, 0.06, 0, { emissive: 0x674cff, emissiveIntensity: 1.2, metalness: 0.55 });
  guard.rotation.z = -0.36;
  box(sword, 0.075, 0.23, 0.075, 0x151b3e, 0, -0.08, 0);
  sphere(sword, 0.065, 0x9deaff, 0, -0.22, 0, [1, 1, 1], { emissive: 0x48bfff, emissiveIntensity: 1.7 });
  sword.position.set(0, -0.44, 0.06);
  sword.rotation.z = -0.28;
  arms[1].add(sword);

  const slash = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.07, 8, 40, Math.PI * 1.3), new THREE.MeshBasicMaterial({ color: 0x8edfff, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending }));
  slash.position.set(0.45, 1.02, 0.34);
  slash.rotation.z = -0.45;
  slash.visible = false;
  root.add(slash);
  root.scale.set(0.94, 1.18, 0.94);
  root.userData = { legs, arms, sword, slash, body, head };
  return root;
}

function createHeroModel(isSecondPlayer = false) {
  if (!isSecondPlayer) return createMainHeroModel();
  const root = new THREE.Group();
  const skin = material(0xffd0bb, { roughness: 0.78 });
  const hair = material(isSecondPlayer ? 0x55ddf0 : 0xf45eb5, { roughness: 0.4, metalness: 0.05, emissive: isSecondPlayer ? 0x075666 : 0x5c0d45, emissiveIntensity: 0.16 });
  const orange = material(0xff913d, { roughness: 0.48 });
  const dark = material(0x17213c, { roughness: 0.7 });
  const gold = material(0xffd477, { metalness: 0.55, roughness: 0.32 });
  const cyan = material(0x8bf9ff, { emissive: 0x27deff, emissiveIntensity: 1.9, metalness: 0.45 });
  const eye = material(0x192039, { roughness: 0.3 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.55, 4, 10), orange);
  body.position.y = 1.08;
  root.add(body);
  const jacketFront = box(root, 0.08, 0.65, 0.035, 0xffd775, 0, 1.07, 0.224);
  jacketFront.rotation.z = -0.04;

  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.31, 0.42, 7, 1), dark);
  skirt.position.y = 0.62;
  skirt.rotation.y = Math.PI / 8;
  root.add(skirt);
  box(root, 0.35, 0.4, 0.22, 0x253b70, -0.28, 1.12, -0.16);
  box(root, 0.38, 0.065, 0.26, 0x53e9f0, -0.28, 1.31, -0.1, { emissive: 0x2cd9ee, emissiveIntensity: 0.6 });

  const legs = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.13, 0.48, 0);
    const legMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.29, 3, 8), dark);
    legMesh.position.y = -0.2;
    leg.add(legMesh);
    const boot = box(leg, 0.19, 0.12, 0.3, 0xffc966, 0.025, -0.4, 0.055);
    boot.rotation.y = -0.08;
    root.add(leg);
    legs.push(leg);
  }

  const arms = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * 0.26, 1.3, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.3, 3, 8), orange);
    sleeve.position.y = -0.18;
    sleeve.rotation.z = side * -0.18;
    arm.add(sleeve);
    const glove = sphere(arm, 0.09, 0xf6c8b7, 0, -0.4, 0.045, [1, 1, 0.9]);
    glove.castShadow = true;
    root.add(arm);
    arms.push(arm);
  }

  const head = sphere(root, 0.255, skin, 0.035, 1.65, 0.015, [0.87, 1.05, 0.86]);
  head.castShadow = true;
  sphere(root, 0.29, hair, -0.025, 1.78, -0.005, [1.12, 0.78, 1.02]);
  sphere(root, 0.14, hair, -0.23, 1.55, -0.035, [0.8, 1.65, 0.88]);
  sphere(root, 0.13, hair, 0.19, 1.54, -0.07, [0.86, 1.5, 0.84]);
  sphere(root, 0.155, hair, -0.23, 1.22, -0.08, [0.55, 1.45, 0.55]);
  sphere(root, 0.12, hair, 0.2, 1.26, -0.1, [0.6, 1.4, 0.55]);
  sphere(root, 0.13, 0xff8bce, -0.16, 1.84, 0.18, [1.05, 0.34, 0.62]);
  sphere(root, 0.09, 0xff9bd8, 0.05, 1.91, 0.16, [1.25, 0.38, 0.52]);
  sphere(root, 0.033, eye.color, -0.08, 1.65, 0.226, [0.75, 1.25, 0.7]);
  sphere(root, 0.033, eye.color, 0.12, 1.65, 0.226, [0.75, 1.25, 0.7]);
  sphere(root, 0.035, gold, 0.27, 1.94, 0.01, [1.15, 0.5, 1.15], { emissive: 0xf49343, emissiveIntensity: 0.4 });

  const sword = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.1, 1.18, 10), cyan);
  blade.position.y = 0.48;
  blade.rotation.z = -0.35;
  sword.add(blade);
  const guard = box(sword, 0.24, 0.055, 0.09, gold, 0, 0.08, 0, { emissive: 0x7d5517, emissiveIntensity: 0.4 });
  guard.rotation.z = -0.35;
  const grip = box(sword, 0.07, 0.22, 0.07, 0x532b56, 0, -0.07, 0);
  grip.rotation.z = -0.35;
  sword.position.set(0.28, 0.88, 0.25);
  sword.rotation.z = -0.25;
  root.add(sword);

  const slash = new THREE.Mesh(
    new THREE.TorusGeometry(0.82, 0.065, 8, 40, Math.PI * 1.3),
    new THREE.MeshBasicMaterial({ color: 0x9bffff, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending })
  );
  slash.position.set(0.45, 1.02, 0.33);
  slash.rotation.z = -0.45;
  slash.visible = false;
  root.add(slash);
  root.userData = { legs, arms, sword, slash, body, head };
  return root;
}

function createShadow() {
  const root = new THREE.Group();
  const armor = material(0x15162c, { roughness: 0.37, metalness: 0.55 });
  const red = material(0xff304f, { emissive: 0xe5002e, emissiveIntensity: 2.3, roughness: 0.25 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.6, 4, 9), armor);
  body.position.y = 0.96;
  root.add(body);
  sphere(root, 0.25, armor, 0.02, 1.6, 0, [0.95, 1.1, 0.9]);
  box(root, 0.5, 0.16, 0.29, 0x24223b, 0, 1.22, 0.02);
  for (const side of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.43, 5), armor);
    horn.position.set(side * 0.21, 1.89, -0.01);
    horn.rotation.z = side * -0.42;
    root.add(horn);
    sphere(root, 0.052, red, side * 0.105, 1.63, 0.221, [1.3, 0.54, 0.7]);
  }
  const blade = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.68, 5), red);
  blade.position.set(0.39, 0.89, 0.13);
  blade.rotation.z = -0.45;
  root.add(blade);
  root.userData.body = body;
  return root;
}

function createVillain() {
  const root = new THREE.Group();
  const armor = material(0x14182b, { roughness: 0.35, metalness: 0.68, emissive: 0x180a31, emissiveIntensity: 0.55 });
  const mantle = material(0x24203d, { roughness: 0.52, metalness: 0.44, emissive: 0x190d38, emissiveIntensity: 0.7 });
  const energy = new THREE.MeshBasicMaterial({ color: 0x9b66ff, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.82, 4, 10), armor);
  body.position.y = 1.05;
  root.add(body);
  const mantleMesh = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.75, 6), mantle);
  mantleMesh.position.set(0, 0.9, -0.04);
  mantleMesh.rotation.x = Math.PI;
  root.add(mantleMesh);
  sphere(root, 0.29, armor, 0, 1.84, 0, [0.9, 1.08, 0.88]);
  const visor = box(root, 0.34, 0.075, 0.045, 0x9c65ff, 0, 1.85, 0.244, { emissive: 0x743dff, emissiveIntensity: 3.2, metalness: 0.3 });
  visor.rotation.z = -0.04;
  for (const side of [-1, 1]) {
    const shoulder = box(root, 0.34, 0.24, 0.36, mantle.color, side * 0.39, 1.38, 0, { emissive: 0x30124f, emissiveIntensity: 0.65 });
    shoulder.rotation.z = side * -0.15;
  }
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.035, 7, 36), energy);
  halo.position.y = 2.22;
  halo.rotation.x = Math.PI / 2.5;
  root.add(halo);
  const aura = new THREE.Mesh(new THREE.SphereGeometry(0.86, 18, 14), new THREE.MeshBasicMaterial({ color: 0x5221a0, transparent: true, opacity: 0.12, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.position.y = 1.15;
  root.add(aura);
  const core = sphere(root, 0.12, 0x75f5ff, 0, 1.18, 0.3, [1, 1.2, 0.65], { emissive: 0x34dfff, emissiveIntensity: 3.4 });
  const light = new THREE.PointLight(0x8c4dff, 0, 10, 2);
  light.position.set(0, 2.05, 0.4);
  root.add(light);
  root.userData = { halo, aura, core, light, body };
  root.position.set(14, 0, -16.2);
  root.visible = false;
  return root;
}

function createEnergyPoint(point) {
  const root = new THREE.Group();
  const inactive = new THREE.MeshBasicMaterial({ color: 0x49718f, transparent: true, opacity: 0.3, depthWrite: false });
  const active = new THREE.MeshBasicMaterial({ color: 0x5cf5ed, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
  const disk = new THREE.Mesh(new THREE.CircleGeometry(1.18, 32), inactive);
  disk.rotation.x = -Math.PI / 2;
  disk.position.y = 0.035;
  root.add(disk);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.055, 7, 40), active);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.09;
  root.add(ring);
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), active);
  beacon.position.y = 0.65;
  root.add(beacon);
  const light = new THREE.PointLight(0x55f4e8, 1.5, 4, 2);
  light.position.y = 0.8;
  root.add(light);
  root.position.set(point.x, 0, point.z);
  root.userData = { ring, beacon, disk, light };
  return root;
}

function createEnergyWave(wave) {
  const root = new THREE.Group();
  const warning = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0xff9c67, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
  warning.rotation.x = -Math.PI / 2;
  warning.position.y = 0.045;
  root.add(warning);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.065, 7, 56), new THREE.MeshBasicMaterial({ color: 0xff8bca, transparent: true, opacity: 0.86, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.12;
  root.add(ring);
  root.position.set(wave.x, 0, wave.z);
  root.userData = { warning, ring };
  return root;
}

function createEnergyBarrier(barrier) {
  const root = new THREE.Group();
  const wallMaterial = new THREE.MeshBasicMaterial({ color: 0xa078ff, transparent: true, opacity: 0.2, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const frameMaterial = new THREE.MeshBasicMaterial({ color: 0x90f8ff, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.85), wallMaterial);
  wall.position.y = 0.95;
  root.add(wall);
  for (const x of [-1.2, 1.2]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2, 0.055), frameMaterial);
    post.position.set(x, 1, 0);
    root.add(post);
  }
  for (const y of [0.04, 1.96]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.055, 0.055), frameMaterial);
    rail.position.y = y;
    root.add(rail);
  }
  root.position.set(barrier.x, 0, barrier.z);
  root.userData = { wall, frameMaterial };
  return root;
}

function createLocationMarker(location) {
  const root = new THREE.Group();
  const color = location.id === "temple" || location.id === "shrine" ? 0xffc78b : 0x69eff4;
  const glow = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.58, blending: THREE.AdditiveBlending, depthWrite: false });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(location.radius * 0.56, 28), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.09, depthWrite: false }));
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.045;
  root.add(disc);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(location.radius * 0.46, 0.035, 6, 36), glow);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.09;
  root.add(ring);
  root.position.set(location.x, 0, location.z);
  root.visible = false;
  root.userData = { ring, disc };
  return root;
}

function createTree(parent, x, z, index) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 2, 7), material(0x53314f));
  trunk.position.y = 1;
  tree.add(trunk);
  const blossom = material(index % 2 ? 0xff89c7 : 0xf36fb7, { roughness: 0.88, emissive: 0x631842, emissiveIntensity: 0.3 });
  const foliage = new THREE.SphereGeometry(0.82, 10, 8);
  for (const [offsetX, offsetY, offsetZ, size] of [[0, 2.15, 0, 1], [-0.55, 1.95, 0, 0.72], [0.5, 1.95, 0.08, 0.72], [0.02, 2.55, -0.05, 0.67]]) {
    const cluster = new THREE.Mesh(foliage, blossom);
    cluster.position.set(offsetX, offsetY, offsetZ);
    cluster.scale.setScalar(size);
    tree.add(cluster);
  }
  tree.position.set(x, 0, z);
  parent.add(tree);
  return tree;
}

function createBuilding(parent, x, z, width, height, depth, index) {
  const building = new THREE.Group();
  const colors = [0x44305d, 0x31506e, 0x6d394e, 0x326354, 0x745137, 0x4d3a77, 0x276075, 0x765046];
  const bodyColor = colors[index % colors.length];
  box(building, width, height, depth, bodyColor, 0, height / 2, 0, { roughness: 0.72, metalness: 0.24 });
  box(building, width + 0.14, 0.14, depth + 0.14, index % 3 ? 0x4fe2ef : 0xff6fba, 0, height - 0.06, 0, { emissive: index % 3 ? 0x147a9b : 0x76204b, emissiveIntensity: 1.4, metalness: 0.46 });
  const windowCyan = material(0x60e9f5, { emissive: 0x18a9e2, emissiveIntensity: 1.1, roughness: 0.25 });
  const windowPink = material(0xff81ca, { emissive: 0xc42e88, emissiveIntensity: 1.15, roughness: 0.25 });
  const floorCount = Math.floor(height / 0.64);
  const columnCount = Math.max(2, Math.floor(width / 0.62));
  for (let floor = 0; floor < floorCount; floor += 1) {
    for (let column = 0; column < columnCount; column += 1) {
      if ((floor * 5 + column * 3 + index) % 5 === 0) continue;
      const windowMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.035), (floor + column + index) % 4 === 0 ? windowPink : windowCyan);
      windowMesh.position.set((column - (columnCount - 1) / 2) * 0.48, 0.38 + floor * 0.58, depth / 2 + 0.025);
      building.add(windowMesh);
    }
  }
  const sign = box(building, width * 0.76, 0.16, 0.08, index % 2 ? 0xff5cbc : 0x5df5ff, 0, Math.min(height - 0.5, 2.4), depth / 2 + 0.055, { emissive: index % 2 ? 0xd52498 : 0x1598d0, emissiveIntensity: 2.1 });
  sign.rotation.z = 0.015;
  building.position.set(x, 0, z);
  parent.add(building);
  return building;
}

function createCityCar(parent, x, z, color = 0x38bbcf, rotation = 0) {
  const car = new THREE.Group();
  box(car, 2.15, 0.48, 0.96, color, 0, 0.53, 0, { roughness: 0.32, metalness: 0.58, emissive: color, emissiveIntensity: 0.08 });
  box(car, 1.12, 0.48, 0.76, 0x8de9f1, -0.08, 0.91, 0, { roughness: 0.2, metalness: 0.34, transparent: true, opacity: 0.78 });
  const rubber = material(0x151b2d, { roughness: 0.92 });
  box(car, 0.38, 0.16, 0.84, color, 0.88, 0.52, 0, { emissive: color, emissiveIntensity: 0.24 });
  for (const xWheel of [-0.68, 0.68]) for (const zWheel of [-0.49, 0.49]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 12), rubber);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(xWheel, 0.28, zWheel);
    car.add(wheel);
  }
  for (const side of [-1, 1]) {
    box(car, 0.16, 0.13, 0.035, 0xdffaff, 1.08, 0.59, side * 0.32, { emissive: 0x66ddff, emissiveIntensity: 1.8 });
    box(car, 0.14, 0.12, 0.035, 0xff5f86, -1.08, 0.58, side * 0.31, { emissive: 0xff315e, emissiveIntensity: 1.4 });
  }
  car.position.set(x, 0, z);
  car.rotation.y = rotation;
  car.traverse((object) => { if (object.isMesh) object.castShadow = true; });
  parent.add(car);
  return car;
}

function createCitizen(parent, x, z, color = 0xff78bd, facing = 0) {
  const citizen = new THREE.Group();
  const coat = material(color, { roughness: 0.62, metalness: 0.12, emissive: color, emissiveIntensity: 0.08 });
  const skin = material(0xf1bd9f, { roughness: 0.82 });
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = box(citizen, 0.11, 0.55, 0.12, 0x1b2945, side * 0.12, 0.34, 0);
    legs.push(leg);
  }
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.46, 3, 8), coat);
  body.position.y = 0.86;
  citizen.add(body);
  sphere(citizen, 0.16, skin.color, 0, 1.43, 0.02, [1, 1.08, 0.92]);
  box(citizen, 0.34, 0.11, 0.28, 0x26384f, 0, 1.57, -0.02);
  citizen.position.set(x, 0, z);
  citizen.rotation.y = facing;
  citizen.userData.legs = legs;
  citizen.traverse((object) => { if (object.isMesh) { object.castShadow = true; object.receiveShadow = true; } });
  parent.add(citizen);
  return citizen;
}

function createVillageHouse(parent, x, z, index = 0) {
  const house = new THREE.Group();
  const walls = [0xff9eaa, 0xffd66e, 0x7fe0bc, 0xd58cff, 0x78caff, 0xffad67, 0xf279c7, 0xc3e86b][index % 8];
  const roof = [0x49334f, 0x354d60, 0x713e55, 0x354b38][index % 4];
  const timber = material(0x49333a, { roughness: 0.76 });
  box(house, 3.9, 2.3, 3.2, walls, 0, 1.18, 0, { roughness: 0.9 });
  box(house, 4.15, 0.16, 3.42, 0x62524d, 0, 0.12, 0, { roughness: 0.9 });
  box(house, 0.78, 1.65, 0.09, 0x543c3d, 0, 0.94, 1.65);
  box(house, 0.63, 1.48, 0.035, 0x9a6a55, 0, 0.86, 1.71, { roughness: 0.8 });
  box(house, 0.84, 0.12, 0.16, 0x332b3b, 0, 1.78, 1.69, { roughness: 0.8 });
  box(house, 0.045, 0.045, 0.035, 0xffd477, 0.2, 0.91, 1.745, { metalness: 0.45 });
  for (const side of [-1, 1]) {
    box(house, 0.64, 0.76, 0.08, 0xeee4cb, side * 1.05, 1.42, 1.65);
    box(house, 0.48, 0.56, 0.035, index % 2 ? 0x8dd9e8 : 0xa6e0e8, side * 1.05, 1.43, 1.705, { roughness: 0.42, metalness: 0.12, emissive: 0x194c58, emissiveIntensity: 0.18 });
    for (const bar of [-0.24, 0, 0.24]) box(house, 0.035, 0.78, 0.055, timber.color, side * 1.05 + bar, 1.42, 1.71);
    box(house, 0.72, 0.07, 0.08, timber.color, side * 1.05, 1.42, 1.74);
    box(house, 0.83, 0.09, 0.24, 0x714553, side * 1.05, 0.98, 1.82, { roughness: 0.82 });
    sphere(house, 0.1, index % 2 ? 0xf67c78 : 0xffc36f, side * 1.05, 1.01, 1.91, [1.5, 0.62, 0.75]);
  }
  for (const side of [-1, 1]) {
    const roofPanel = box(house, 4.8, 0.2, 1.78, roof, 0, 2.62, side * 0.63, { roughness: 0.52, metalness: 0.2 });
    roofPanel.rotation.x = side * 0.4;
  }
  box(house, 5.05, 0.17, 0.26, roof, 0, 3.03, 0, { roughness: 0.48, metalness: 0.2 });
  box(house, 4.35, 0.14, 0.24, timber.color, 0, 2.5, 1.55);
  box(house, 0.09, 2.24, 0.11, timber.color, -1.91, 1.2, 1.65);
  box(house, 0.09, 2.24, 0.11, timber.color, 1.91, 1.2, 1.65);
  box(house, 0.42, 0.62, 0.42, 0x54434d, 1.48, 2.9, -0.58, { roughness: 0.9 });
  box(house, 0.5, 0.11, 0.5, 0x725663, 1.48, 3.26, -0.58, { roughness: 0.8 });
  const hangingLamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), material(0xffce79, { emissive: 0xff9c45, emissiveIntensity: 1.6 }));
  hangingLamp.position.set(0, 1.82, 1.86);
  house.add(hangingLamp);
  house.position.set(x, 0, z);
  house.rotation.y = z > 0 ? Math.PI : 0;
  house.traverse((object) => { if (object.isMesh) object.castShadow = true; });
  parent.add(house);
  return house;
}

function createVillageWell(parent, x, z) {
  const well = new THREE.Group();
  const stone = material(0x8a8984, { roughness: 0.94 });
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.54, 16), material(0x34778a, { emissive: 0x12455e, emissiveIntensity: 0.7, roughness: 0.22, metalness: 0.5 }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.48;
  well.add(water);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.82, 0.72, 12, 1, true), stone);
  wall.position.y = 0.38;
  well.add(wall);
  for (let postX of [-0.72, 0.72]) {
    box(well, 0.12, 1.65, 0.12, 0x624a3b, postX, 1.15, 0, { roughness: 0.85 });
  }
  const beam = box(well, 1.65, 0.12, 0.14, 0x624a3b, 0, 1.93, 0, { roughness: 0.85 });
  beam.rotation.z = 0.02;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.62, 4), material(0x9b584d, { roughness: 0.78 }));
  roof.position.y = 2.2;
  roof.rotation.y = Math.PI / 4;
  well.add(roof);
  box(well, 0.06, 0.9, 0.06, 0x392e38, 0, 1.42, 0.08);
  well.position.set(x, 0, z);
  parent.add(well);
  return well;
}

function createVillageMarketStall(parent, x, z, color = 0xe36f70) {
  const stall = new THREE.Group();
  const wood = material(0x644b3e, { roughness: 0.86 });
  box(stall, 2.8, 0.13, 1.25, 0xb48765, 0, 0.9, 0, { roughness: 0.86 });
  for (const px of [-1.24, 1.24]) for (const pz of [-0.48, 0.48]) box(stall, 0.09, 1.35, 0.09, wood.color, px, 0.67, pz, { roughness: 0.86 });
  box(stall, 3.05, 0.12, 1.55, color, 0, 1.42, 0, { roughness: 0.78 });
  for (const stripe of [-1, 0, 1]) box(stall, 0.045, 0.13, 1.5, 0xffdfaa, stripe * 0.72, 1.42, 0.015, { roughness: 0.78 });
  for (let crate = -1; crate <= 1; crate += 1) {
    const produce = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 6), material([0xe45c64, 0xf1c650, 0x78b766][crate + 1], { roughness: 0.55 }));
    produce.position.set(crate * 0.66, 1.12, 0.05);
    produce.scale.set(1.3, 0.8, 0.9);
    stall.add(produce);
  }
  stall.position.set(x, 0, z);
  parent.add(stall);
  return stall;
}

function createVillageGarden(parent, x, z, index = 0) {
  const garden = new THREE.Group();
  const soil = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 6.2), material(0x594938, { roughness: 1 }));
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = -0.025;
  garden.add(soil);
  for (const row of [-1.65, -0.55, 0.55, 1.65]) {
    for (let crop = -3; crop <= 3; crop += 1) {
      const plant = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.48 + (crop + index) % 2 * 0.1, 5), material((crop + index) % 3 === 0 ? 0xa6c55d : 0x579558, { roughness: 0.94 }));
      plant.position.set(crop * 0.49, 0.24, row);
      garden.add(plant);
    }
  }
  const fence = material(0x9c7954, { roughness: 0.9 });
  for (const side of [-1, 1]) {
    for (let post = -3; post <= 3; post += 1) box(garden, 0.07, 0.58, 0.07, fence.color, side * 4, 0.28, post * 0.9, { roughness: 0.9 });
    box(garden, 0.08, 0.12, 6.2, fence.color, side * 4, 0.42, 0, { roughness: 0.9 });
  }
  for (const side of [-1, 1]) {
    for (let post = -4; post <= 4; post += 1) box(garden, 0.07, 0.58, 0.07, fence.color, post * 0.9, 0.28, side * 3, { roughness: 0.9 });
    box(garden, 8.2, 0.12, 0.08, fence.color, 0, 0.42, side * 3, { roughness: 0.9 });
  }
  garden.position.set(x, 0, z);
  parent.add(garden);
  return garden;
}

function createVillageResident(parent, x, z, outfitColor, hairColor = 0x342c3c) {
  const resident = new THREE.Group();
  const outfit = material(outfitColor, { roughness: 0.86 });
  const hair = material(hairColor, { roughness: 0.82 });
  const skin = material(0xe5b596, { roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.42, 3, 7), outfit);
  body.position.y = 0.72;
  resident.add(body);
  sphere(resident, 0.17, skin, 0, 1.18, 0.02, [0.92, 1.04, 0.9]);
  sphere(resident, 0.18, hair, 0, 1.31, -0.025, [1, 0.48, 0.92]);
  for (const side of [-1, 1]) {
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.24, 2, 6), outfit);
    sleeve.position.set(side * 0.22, 0.76, 0.02);
    sleeve.rotation.z = side * -0.16;
    resident.add(sleeve);
    box(resident, 0.13, 0.12, 0.25, 0x3a3140, side * 0.12, 0.12, 0.04);
  }
  resident.position.set(x, 0, z);
  parent.add(resident);
  return resident;
}

function createHill(parent, x, z, scale = 1) {
  const hill = new THREE.Mesh(
    new THREE.SphereGeometry(1, 16, 12),
    material(0x334d58, { roughness: 1, metalness: 0 })
  );
  hill.scale.set(18 * scale, 8 * scale, 15 * scale);
  hill.position.set(x, -3.5 * scale, z);
  hill.receiveShadow = true;
  parent.add(hill);
  return hill;
}

function createToriiGate(parent, x, z, scale = 1) {
  const gate = new THREE.Group();

  const red = material(0xd92735, {
    roughness: 0.45,
    metalness: 0.12
  });

  const black = material(0x25213a, {
    roughness: 0.5
  });

  // Two vertical pillars
  box(gate, 0.22, 2.5, 0.22, 0xd92735,
    -1.15, 1.25, 0);

  box(gate, 0.22, 2.5, 0.22, 0xd92735,
    1.15, 1.25, 0);

  // Main horizontal beam
  box(gate, 3.3, 0.24, 0.38, 0xd92735,
    0, 2.55, 0);

  // Upper roof beam
  box(gate, 3.7, 0.2, 0.48, 0x25213a,
    0, 2.78, 0);

  // Decorative center plaque
  box(gate, 0.48, 0.38, 0.08, 0xffd477,
    0, 2.35, 0.24);

  gate.position.set(x, 0, z);
  gate.scale.setScalar(scale);

  parent.add(gate);

  return gate;
}

function createBridge(parent, x, z) {
  const water = new THREE.Mesh(new THREE.PlaneGeometry(13, 2.2), new THREE.MeshStandardMaterial({ color: 0x16456b, emissive: 0x07304b, emissiveIntensity: 0.8, roughness: 0.22, metalness: 0.64 }));
  water.rotation.x = -Math.PI / 2;
  water.position.set(x, -0.055, z);
  parent.add(water);
  const wood = material(0x735b67, { roughness: 0.74, metalness: 0.08 });
  box(parent, 4.8, 0.16, 5.5, wood.color, x, 0.04, z, { roughness: 0.74, metalness: 0.08 });
  for (let plank = -2; plank <= 2; plank += 1) {
    box(parent, 4.65, 0.035, 0.055, 0xb19c9d, x, 0.135, z + plank * 0.9, { roughness: 0.8 });
  }
  for (const side of [-1, 1]) {
    for (const support of [-1.9, 1.9]) box(parent, 0.12, 0.9, 0.12, 0x3d4e6a, x + side * 2.18, 0.48, z + support);
    box(parent, 0.12, 0.12, 5.25, 0xff85cb, x + side * 2.18, 0.9, z, { emissive: 0x982d68, emissiveIntensity: 0.75 });
  }
}

function createPark(parent, x, z) {
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(13, 9), material(0x245947, { roughness: 0.92, emissive: 0x102c32, emissiveIntensity: 0.35 }));
  grass.rotation.x = -Math.PI / 2;
  grass.position.set(x, -0.035, z);
  grass.receiveShadow = true;
  parent.add(grass);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 8.4), material(0x887783, { roughness: 0.86 }));
  path.rotation.x = -Math.PI / 2;
  path.position.set(x, -0.012, z - 0.1);
  parent.add(path);
  const pond = new THREE.Mesh(new THREE.CircleGeometry(1.45, 24), new THREE.MeshStandardMaterial({ color: 0x3185a0, emissive: 0x075374, emissiveIntensity: 0.7, roughness: 0.2, metalness: 0.6 }));
  pond.rotation.x = -Math.PI / 2;
  pond.scale.set(1.35, 0.62, 1);
  pond.position.set(x + 3.5, -0.005, z + 1.2);
  parent.add(pond);
  for (let index = 0; index < 5; index += 1) createTree(parent, x - 5 + index * 2.5, z + (index % 2 ? -3.3 : 3.1), index + 10);
  for (const side of [-1, 1]) {
    const bench = new THREE.Group();
    box(bench, 1.05, 0.12, 0.32, 0xa77477, 0, 0.55, 0);
    box(bench, 1.05, 0.44, 0.1, 0x745763, 0, 0.82, -0.12);
    for (const foot of [-0.38, 0.38]) box(bench, 0.09, 0.52, 0.1, 0x4e536d, foot, 0.3, 0);
    bench.position.set(x + side * 3.9, 0, z - 1.2);
    parent.add(bench);
  }
}

function createLantern(parent, x, z, color = 0xffa65b) {
  const lantern = new THREE.Group();
  const frame = material(0x46304d, { metalness: 0.42, roughness: 0.5 });
  const glow = material(color, { emissive: color, emissiveIntensity: 2.2, roughness: 0.42 });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 1.25, 6), frame);
  stem.position.y = 0.63;
  lantern.add(stem);
  box(lantern, 0.42, 0.1, 0.34, frame.color, 0, 1.28, 0);
  const glass = box(lantern, 0.3, 0.42, 0.24, glow.color, 0, 1.05, 0, { emissive: color, emissiveIntensity: 2.4, transparent: true, opacity: 0.88 });
  lantern.userData.glass = glass.material;
  box(lantern, 0.42, 0.08, 0.34, frame.color, 0, 0.82, 0);
  box(lantern, 0.48, 0.08, 0.39, frame.color, 0, 1.48, 0);
  lantern.position.set(x, 0, z);
  parent.add(lantern);
  return lantern;
}

function createShoppingStreet(parent, registerCollision) {
  const lanterns = [];
  const wood = material(0x4a3046, { roughness: 0.76 });
  const paper = material(0xff557f, { emissive: 0xc31c56, emissiveIntensity: 1.15, roughness: 0.7 });
  for (let index = 0; index < 3; index += 1) {
    const x = 0.8 + index * 2.55;
    const shop = new THREE.Group();
    box(shop, 2.35, 1.8, 1.55, index % 2 ? 0x9d645c : 0x927258, 0, 0.9, 0, { roughness: 0.83 });
    box(shop, 2.6, 0.15, 1.85, wood.color, 0, 1.86, 0);
    box(shop, 2.82, 0.14, 2.05, 0x28284a, 0, 2.02, 0, { metalness: 0.3 });
    box(shop, 1.92, 0.8, 0.08, 0x342b45, 0, 0.76, 0.8, { roughness: 0.74 });
    for (const side of [-1, 1]) box(shop, 0.08, 0.78, 0.1, 0xf1c47e, side * 0.94, 0.77, 0.87);
    box(shop, 1.18, 0.35, 0.08, index % 2 ? 0x42dbea : 0xff527e, 0, 1.55, 0.89, { emissive: index % 2 ? 0x15909c : 0x94173f, emissiveIntensity: 1.3 });
    box(shop, 0.78, 0.46, 0.08, paper.color, 0, 2.28, 0.83, { emissive: 0x921d4a, emissiveIntensity: 1.15 });
    for (let slat = 0; slat < 5; slat += 1) {
      box(shop, 0.055, 1.2, 0.065, wood.color, -0.78 + slat * 0.39, 0.92, 0.93);
    }
    for (let panel = -1; panel <= 1; panel += 1) {
      box(shop, 0.38, 0.32, 0.06, panel === 0 ? 0xff8b75 : paper.color, panel * 0.41, 1.32, 0.95, { emissive: panel === 0 ? 0x8e3032 : 0x921d4a, emissiveIntensity: 0.8 });
    }
    shop.position.set(x, 0, -7.8);
    parent.add(shop);
    registerCollision(x, -7.8, 1.3, 1.12, shop);
    lanterns.push(createLantern(parent, x - 0.9, -5.55, index % 2 ? 0xffa65b : 0xff668e));
  }
  return lanterns;
}

function createOldTownPlaza(parent, x, z) {
  const base = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 7.2), material(0x574b53, { roughness: 0.88, metalness: 0.08 }));
  base.rotation.x = -Math.PI / 2;
  base.position.set(x, -0.075, z);
  base.receiveShadow = true;
  parent.add(base);
  const paverColors = [0x897879, 0x766974, 0x95817a];
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 6; column += 1) {
      box(parent, 1.48, 0.045, 1.58, paverColors[(row + column) % paverColors.length], x - 4.5 + column * 1.5, -0.025, z - 2.85 + row * 1.62, { roughness: 0.92, metalness: 0.04 });
    }
  }
}

function createShrine(parent, x, z, registerCollision) {
  const shrine = new THREE.Group();
  const vermilion = material(0xc84b4e, { roughness: 0.52, metalness: 0.18 });
  const roof = material(0x293549, { roughness: 0.44, metalness: 0.38 });
  box(shrine, 1.72, 1.22, 1.3, 0xb76b53, 0, 0.68, 0.1, { roughness: 0.78 });
  box(shrine, 1.05, 0.78, 0.12, 0x37273e, 0, 0.47, 0.78);
  box(shrine, 2.18, 0.16, 1.7, roof.color, 0, 1.35, 0.05, { metalness: 0.45 });
  box(shrine, 2.52, 0.18, 1.9, vermilion.color, 0, 1.48, 0.03, { emissive: 0x401318, emissiveIntensity: 0.42 });
  for (const side of [-1, 1]) {
    const post = box(parent, 0.23, 3.3, 0.24, vermilion.color, x + side * 1.55, 1.65, z + 1.45, { emissive: 0x51191d, emissiveIntensity: 0.42 });
    post.castShadow = true;
    registerCollision(x + side * 1.55, z + 1.45, 0.2, 0.2, post);
  }
  box(parent, 3.8, 0.28, 0.34, vermilion.color, x, 3.18, z + 1.45, { emissive: 0x51191d, emissiveIntensity: 0.42 });
  box(parent, 4.3, 0.24, 0.4, vermilion.color, x, 3.5, z + 1.45, { emissive: 0x51191d, emissiveIntensity: 0.42 });
  box(parent, 0.5, 0.28, 0.42, 0xe9be79, x, 3.19, z + 1.45, { emissive: 0x70471b, emissiveIntensity: 0.36 });
  shrine.position.set(x, 0, z - 2.2);
  parent.add(shrine);
  registerCollision(x, z - 2.2, 1.25, 0.95, shrine);
  const lanterns = [createLantern(parent, x - 2.6, z - 0.4, 0xffca7a), createLantern(parent, x + 2.6, z - 0.4, 0xffca7a)];
  const garden = new THREE.Mesh(new THREE.CircleGeometry(2.35, 18), material(0x435c50, { roughness: 0.92 }));
  garden.rotation.x = -Math.PI / 2;
  garden.position.set(x, -0.015, z + 0.2);
  parent.add(garden);
  return { shrine, lanterns };
}

function createTemple(parent, x, z) {
  const group = new THREE.Group();
  const warm = material(0xffd17c, { roughness: 0.48, metalness: 0.25 });
  const roof = material(0x33264f, { roughness: 0.36, metalness: 0.5, emissive: 0x180b32, emissiveIntensity: 0.5 });
  box(group, 2.35, 0.24, 1.45, 0xf2bd70, 0, 0.77, 0);
  box(group, 1.9, 0.7, 1.15, 0xa95861, 0, 0.36, 0);
  box(group, 0.42, 0.55, 0.1, 0x563355, 0, 0.33, 0.59);
  for (let level = 0; level < 3; level += 1) {
    const y = 1.02 + level * 0.61;
    const roofWidth = 3.1 - level * 0.61;
    const roofMesh = new THREE.Mesh(new THREE.ConeGeometry(roofWidth * 0.64, 0.64, 4, 1), roof);
    roofMesh.rotation.y = Math.PI / 4;
    roofMesh.position.y = y;
    roofMesh.scale.z = 0.72;
    group.add(roofMesh);
    box(group, 0.16, 0.47, 0.17, warm, -0.7 + level * 0.14, y - 0.48, 0.08);
    box(group, 0.16, 0.47, 0.17, warm, 0.7 - level * 0.14, y - 0.48, 0.08);
  }
  group.position.set(x, 0, z);
  group.scale.setScalar(0.74);
  parent.add(group);
  return group;
}

function createTower(parent, x, z) {
  const group = new THREE.Group();
  const ivory = material(0xf3d6d2, { roughness: 0.35, metalness: 0.36, emissive: 0x783256, emissiveIntensity: 0.28 });
  const coral = material(0xe96585, { roughness: 0.38, metalness: 0.3 });
  for (let level = 0; level < 5; level += 1) {
    const y = 1 + level * 1.2;
    const radius = 0.55 - level * 0.065;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.53, radius, 1.16, 7), ivory);
    shaft.position.y = y + 0.55;
    group.add(shaft);
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.45, radius * 1.3, 0.12, 8), coral);
    deck.position.y = y;
    group.add(deck);
    const light = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 6), material(0x72f3ff, { emissive: 0x31e4ff, emissiveIntensity: 2 }));
    light.position.set(0, y + 0.55, radius * 0.49);
    group.add(light);
  }
  group.position.set(x, 0, z);
  group.scale.setScalar(0.85);
  parent.add(group);
  return group;
}

function createCastle(parent, x, z) {
  const castle = new THREE.Group();
  const plaster = material(0xe5e7e8, { roughness: 0.72 });
  const roof = material(0x28546a, { roughness: 0.34, metalness: 0.52, emissive: 0x0c293b, emissiveIntensity: 0.48 });
  const stone = material(0x535c72, { roughness: 0.86 });
  const gold = material(0xffd47b, { metalness: 0.58, emissive: 0x9c681d, emissiveIntensity: 0.55 });
  box(castle, 4.1, 0.42, 3.2, stone, 0, 0.21, 0);
  box(castle, 3.55, 0.3, 2.8, stone, 0, 0.54, 0);

  for (let floor = 0; floor < 4; floor += 1) {
    const width = 3.25 - floor * 0.48;
    const depth = 2.35 - floor * 0.34;
    const wallHeight = floor === 3 ? 0.72 : 0.82;
    const baseY = 0.7 + floor * 0.9;
    box(castle, width, wallHeight, depth, plaster, 0, baseY + wallHeight / 2, 0);
    for (const side of [-1, 1]) {
      const window = box(castle, 0.2, 0.34, 0.045, 0x182947, side * width * 0.24, baseY + wallHeight * 0.53, depth / 2 + 0.03, { emissive: 0x162e55, emissiveIntensity: 0.4 });
      window.rotation.z = side * 0.04;
    }
    const eaves = box(castle, width + 0.62, 0.12, depth + 0.62, roof.color, 0, baseY + wallHeight + 0.1, 0, { emissive: 0x0d3341, emissiveIntensity: 0.5, metalness: 0.55 });
    eaves.rotation.y = Math.PI / 4;
    const roofPeak = new THREE.Mesh(new THREE.ConeGeometry(width * 0.77, 0.7, 4), roof);
    roofPeak.rotation.y = Math.PI / 4;
    roofPeak.scale.z = depth / width;
    roofPeak.position.set(0, baseY + wallHeight + 0.45, 0);
    castle.add(roofPeak);
    if (floor < 3) {
      box(castle, 0.17, 0.32, 0.18, gold, -width * 0.37, baseY + wallHeight + 0.38, depth * 0.34);
      box(castle, 0.17, 0.32, 0.18, gold, width * 0.37, baseY + wallHeight + 0.38, depth * 0.34);
    }
  }

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.58, 6), gold);
  finial.position.set(0, 4.95, 0);
  castle.add(finial);
  const beacon = new THREE.PointLight(0xffc978, 34, 8, 2);
  beacon.position.set(0, 3.2, 2.7);
  castle.add(beacon);
  castle.position.set(x, 0, z);
  castle.scale.setScalar(1.24);
  parent.add(castle);
  return castle;
}

function createHeroBillboard(parent, x, z) {
  const billboard = new THREE.Group();
  const frame = material(0x152949, { metalness: 0.7, roughness: 0.3 });
  const neon = material(0x52eaf4, { emissive: 0x1e9bc9, emissiveIntensity: 1.5, metalness: 0.3 });
  box(billboard, 2.42, 3.22, 0.18, frame, 0, 2.48, 0);
  box(billboard, 2.26, 3.05, 0.045, 0x131c39, 0, 2.5, 0.115);
  const screen = box(billboard, 2.08, 2.83, 0.025, 0x24275f, 0, 2.51, 0.15, { emissive: 0x24275f, emissiveIntensity: 0.55, roughness: 0.42 });
  const sunset = sphere(billboard, 0.67, 0xf16484, 0.52, 3.29, 0.2, [1, 1, 0.4], { emissive: 0x7e244e, emissiveIntensity: 0.8 });
  sunset.material.transparent = true;
  sunset.material.opacity = 0.88;
  for (let index = 0; index < 5; index += 1) {
    box(billboard, 0.12 + index % 2 * 0.12, 0.5 + index % 3 * 0.18, 0.04, index % 2 ? 0x276386 : 0x34386c, -0.76 + index * 0.32, 1.54 + index % 3 * 0.08, 0.18, { emissive: 0x123554, emissiveIntensity: 0.6 });
  }
  box(billboard, 1.95, 0.035, 0.05, 0x52eaf4, 0, 1.13, 0.21, { emissive: 0x1c9fc0, emissiveIntensity: 1.4 });
  const billboardHero = createHeroModel();
  billboardHero.position.set(-0.28, 0.68, 0.36);
  billboardHero.scale.setScalar(0.91);
  billboardHero.rotation.y = -0.1;
  billboardHero.traverse((object) => {
    if (object.isMesh) object.castShadow = true;
  });
  billboard.add(billboardHero);
  box(billboard, 2.5, 0.055, 0.06, neon.color, 0, 4.13, 0.12, { emissive: 0x167da5, emissiveIntensity: 1.6 });
  box(billboard, 0.08, 3.05, 0.09, neon.color, -1.2, 2.48, 0.12, { emissive: 0x167da5, emissiveIntensity: 1.2 });
  box(billboard, 0.08, 3.05, 0.09, 0xff62bd, 1.2, 2.48, 0.12, { emissive: 0x942466, emissiveIntensity: 1.3 });
  for (const side of [-0.72, 0.72]) box(billboard, 0.08, 2.1, 0.09, frame.color, side, -0.55, 0);
  box(billboard, 2.8, 0.17, 0.52, frame.color, 0, -0.68, 0);
  const glow = new THREE.PointLight(0x4deaf4, 18, 6, 2);
  glow.position.set(0, 3, 1.1);
  billboard.add(glow);
  billboard.position.set(x, 0.65, z);
  parent.add(billboard);
  return billboard;
}

function createGate(parent, x) {
  const gate = new THREE.Group();
  const vermilion = material(0xff398f, { emissive: 0xb31f76, emissiveIntensity: 1.8, metalness: 0.3, roughness: 0.35 });
  const pearl = material(0xffd7fa, { emissive: 0x8e3c9e, emissiveIntensity: 0.55 });
  box(gate, 0.28, 3.8, 0.3, vermilion, -1.55, 1.9, 0);
  box(gate, 0.28, 3.8, 0.3, vermilion, 1.55, 1.9, 0);
  box(gate, 4.1, 0.32, 0.44, vermilion, 0, 3.72, 0);
  box(gate, 4.65, 0.32, 0.56, vermilion, 0, 4.13, 0);
  box(gate, 0.46, 0.2, 0.6, pearl, 0, 3.47, 0);
  const aura = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.4), new THREE.MeshBasicMaterial({ color: 0xff45cb, transparent: true, opacity: 0.16, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  aura.position.set(0, 1.82, -0.07);
  gate.add(aura);
  const label = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.08), material(0xffb6e9, { emissive: 0xff3fc3, emissiveIntensity: 2 }));
  label.position.set(0, 3.2, 0.28);
  gate.add(label);
  gate.position.set(x, 0, 0);
  parent.add(gate);
  return gate;
}

function addStars(scene) {
  const positions = [];
  for (let index = 0; index < 260; index += 1) {
    const x = (index * 37 % 130) - 14;
    const y = 3 + (index * 19 % 23);
    const z = -24 - (index * 13 % 35);
    positions.push(x, y, z);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const stars = new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xd7ddff, size: 0.06, sizeAttenuation: true, transparent: true, opacity: 0.78 }));
  scene.add(stars);
  return stars;
}

function addBackdrop(scene) {
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(180, 48), new THREE.MeshBasicMaterial({ color: 0x161d50 }));
  sky.position.set(42, 16, -39);
  scene.add(sky);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(4.4, 40, 32), new THREE.MeshBasicMaterial({ color: 0xf35483 }));
  moon.position.set(22, 12, -33);
  scene.add(moon);
  const moonRings = new THREE.Mesh(new THREE.TorusGeometry(5.1, 0.045, 7, 80), new THREE.MeshBasicMaterial({ color: 0xff8eb9, transparent: true, opacity: 0.8 }));
  moonRings.position.set(22, 12, -32.9);
  scene.add(moonRings);
  for (let index = 0; index < 5; index += 1) {
    const ridge = new THREE.Mesh(new THREE.ConeGeometry(8 + index * 1.5, 7 + index * 1.1, 5), material(index % 2 ? 0x34335f : 0x273358, { roughness: 1, metalness: 0 }));
    ridge.position.set(index * 15 - 5, 1.3, -23 - index * 2.2);
    ridge.rotation.y = Math.PI / 5;
    scene.add(ridge);
  }
  return { sky, moon, moonRings, stars: addStars(scene) };
}

function makeRenderer(canvas, options = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: options.antialias ?? true, alpha: options.alpha ?? false, powerPreference: "high-performance", preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, options.pixelRatio || 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  return renderer;
}

export function createScene(canvas, previewCanvas) {
  const renderer = makeRenderer(canvas);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x161a4c);
  const originalSkyColor = scene.background.clone();
  const daylightSkyColor = new THREE.Color(0x526c8c);
  const restoredSkyColor = new THREE.Color(0x2b4c78);
  const snowSkyColor = new THREE.Color(0x7488a8);
  const rainSkyColor = new THREE.Color(0x0b1937);
  scene.fog = new THREE.Fog(0x1a194a, 37, 105);
  const originalFogColor = scene.fog.color.clone();
  const daylightFogColor = new THREE.Color(0x344c6b);
  const restoredFogColor = new THREE.Color(0x244968);
  const snowFogColor = new THREE.Color(0x607a99);
  const rainFogColor = new THREE.Color(0x132745);
  const dayMoonColor = new THREE.Color(0xffd7c5);
  const nightMoonColor = new THREE.Color(0xf35483);
  const cycleSkyColor = new THREE.Color();
  const cycleFogColor = new THREE.Color();
  const camera = new THREE.PerspectiveCamera(49, 1, 0.1, 140);
  const cameraCurrentQuaternion = new THREE.Quaternion();
  const cameraTargetQuaternion = new THREE.Quaternion();
  const cameraLookTarget = new THREE.Vector3();
  const solidRects = [];
  const cameraBlockers = [];
  const cameraRaycaster = new THREE.Raycaster();
  let cameraInitialized = false;
  const cityAmbient = new THREE.HemisphereLight(0xbecaff, 0x241b42, 2.05);
  scene.add(cityAmbient);
  const keyLight = new THREE.DirectionalLight(0xffd3e2, 3.2);
  keyLight.position.set(-5, 15, 11);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -18;
  keyLight.shadow.camera.right = 18;
  keyLight.shadow.camera.top = 16;
  keyLight.shadow.camera.bottom = -12;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);
  const neonFill = new THREE.PointLight(0x4bddff, 90, 28, 2);
  neonFill.position.set(9, 5, 5);
  scene.add(neonFill);
  const pinkFill = new THREE.PointLight(0xf346a6, 115, 34, 2);
  pinkFill.position.set(33, 5, -2);
  scene.add(pinkFill);
  const gateFill = new THREE.PointLight(0xff42cf, 135, 17, 2);
  gateFill.position.set(WORLD_LENGTH - 5.1, 2.3, 0);
  scene.add(gateFill);
  const villainLight = new THREE.PointLight(0x793cff, 0, 18, 2);
  scene.add(villainLight);
  const restorationLight = new THREE.PointLight(0x62f7ff, 0, 15, 2);
  scene.add(restorationLight);
  const restorationMaterial = new THREE.MeshBasicMaterial({ color: 0x57f5fa, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const restorationLines = [-4.25, 0, 4.25].map((z) => {
    const line = new THREE.Mesh(new THREE.BoxGeometry(WORLD_LENGTH, 0.065, 0.13), restorationMaterial);
    line.position.set(0, 0.055, z);
    line.scale.x = 0;
    line.visible = false;
    scene.add(line);
    return line;
  });
  const backdrop = addBackdrop(scene);
  const nightBackdropColor = backdrop.sky.material.color.clone();
  const sunsetBackdropColor = new THREE.Color(0xf08a99);
  const snowBackdropColor = new THREE.Color(0x91a9c2);
  const rainBackdropColor = new THREE.Color(0x101d37);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_LENGTH + 8, 190), material(0x171d38, { roughness: 0.44, metalness: 0.38 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(WORLD_LENGTH / 2, -0.12, -18);
  floor.receiveShadow = true;
  scene.add(floor);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_LENGTH + 2, 10), material(0x11152f, { roughness: 0.31, metalness: 0.56 }));
  street.rotation.x = -Math.PI / 2;
  street.position.set(WORLD_LENGTH / 2, -0.08, 0);
  street.receiveShadow = true;
  scene.add(street);
  const laneMaterial = material(0x56e8f3, { emissive: 0x138ea9, emissiveIntensity: 0.68, roughness: 0.36 });
  for (const z of [-4.25, 4.25]) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(WORLD_LENGTH, 0.035, 0.045), laneMaterial);
    line.position.set(WORLD_LENGTH / 2, -0.035, z);
    scene.add(line);
  }
  for (let x = 0; x < WORLD_LENGTH; x += 2.3) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.025, 0.055), material(0xffb2ca, { emissive: 0xa83260, emissiveIntensity: 0.45 }));
    dash.position.set(x, -0.026, 0);
    scene.add(dash);
  }
  const sidewalkMat = material(0x2d2850, { roughness: 0.8, metalness: 0.13 });
  for (const z of [-6, 6]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(WORLD_LENGTH, 0.25, 1.7), sidewalkMat);
    curb.position.set(WORLD_LENGTH / 2, 0.03, z);
    curb.receiveShadow = true;
    scene.add(curb);
  }
  const sideStreet = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_LENGTH, 6), street.material);
  sideStreet.rotation.x = -Math.PI / 2;
  sideStreet.position.set(WORLD_LENGTH / 2, -0.075, 36);
  sideStreet.receiveShadow = true;
  scene.add(sideStreet);
  const backStreet = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_LENGTH, 6), street.material);
  backStreet.rotation.x = -Math.PI / 2;
  backStreet.position.set(WORLD_LENGTH / 2, -0.075, -36);
  backStreet.receiveShadow = true;
  scene.add(backStreet);
  for (const x of [20, 40, 60, 80]) {
    const crossStreet = new THREE.Mesh(new THREE.PlaneGeometry(7, 165), street.material);
    crossStreet.rotation.x = -Math.PI / 2;
    crossStreet.position.set(x, -0.07, -18);
    crossStreet.receiveShadow = true;
    scene.add(crossStreet);
  }
  // Fill the side streets with small, walkable neighborhoods instead of leaving
  // the space behind the main road as an empty plaza.
  const districtBlocks = [
    [14, -23, 0], [14, 23, 1], [36, -24, 2], [59, 24, 3],
    [78, -23, 4], [98, 23, 5], [3, 24, 6], [57, -24, 7]
  ];
  districtBlocks.forEach(([x, z, variant], index) => {
    const house = index % 2 === 0
      ? createVillageHouse(scene, x, z, variant)
      : createBuilding(scene, x, z, 5.3, 8.5 + (index % 3) * 1.8, 4.4, variant + 12);
    if (index % 2 === 1 && z > 0) house.rotation.y = Math.PI;
    registerLandmarkCollision(solidRects, cameraBlockers, x, z, 2.75, 2.3, house);
    const garden = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 6.2), material(index % 2 ? 0x31583e : 0x3d6844, { roughness: 0.96 }));
    garden.rotation.x = -Math.PI / 2;
    garden.position.set(x, -0.085, z + (z > 0 ? 4.8 : -4.8));
    garden.receiveShadow = true;
    scene.add(garden);
    for (const side of [-1, 1]) {
      const treeX = x + side * 4.5;
      const tree = createTree(scene, treeX, z + (z > 0 ? 4.4 : -4.4), 90 + index * 2 + side);
      registerLandmarkCollision(solidRects, cameraBlockers, treeX, tree.position.z, 0.58, 0.58, tree);
    }
  });

  // Give the main street a continuous, readable neighborhood on both sides.
  // The buildings stay behind the sidewalks so the road remains open to play.
  for (let index = 0; index < 25; index += 1) {
    const x = 4.5 + index * 4;
    for (const side of [-1, 1]) {
      if (side < 0 && index >= 1 && index <= 2) continue;
      // Keep the riverside bridge approach clear of buildings and collisions.
      if (side > 0 && (index === 8 || index === 9)) continue;
      const z = side * 13.4;
      const variant = index * 2 + (side > 0 ? 1 : 0);
      if (index % 5 === 2) {
        const house = createVillageHouse(scene, x, z, variant);
        registerLandmarkCollision(solidRects, cameraBlockers, x, z, 2.55, 1.85, house);
      } else {
        const building = createBuilding(scene, x, z, 3.25, 8 + (index % 4) * 2.4, 4.2, variant);
        if (side > 0) building.rotation.y = Math.PI;
        registerLandmarkCollision(solidRects, cameraBlockers, x, z, 1.75, 2.2, building);
      }
    }
  }

  // Add a small residential row around the starting stretch as well, so the
  // player sees homes immediately after entering the city.
  for (const [index, x] of [0, 8].entries()) {
    for (const side of [-1, 1]) {
      const z = side * 19;
      const house = createVillageHouse(scene, x, z, 70 + index * 2 + (side > 0 ? 1 : 0));
      registerLandmarkCollision(solidRects, cameraBlockers, x, z, 2.55, 1.85, house);
    }
  }

  const roadCars = [
    [8, -9.3, 0x34cbe0], [31, 9.3, 0xff658e], [52, -9.3, 0xffc45e],
    [73, 9.3, 0xa87bff], [95, -9.3, 0x58d69a]
  ];
  const animatedCars = roadCars.map(([x, z, color], index) => {
    const car = createCityCar(scene, x, z, color, index % 2 ? Math.PI : 0);
    registerLandmarkCollision(solidRects, cameraBlockers, x, z, 1.2, 0.75, car);
    car.userData.baseX = x;
    car.userData.direction = index % 2 ? -1 : 1;
    car.userData.speed = 0.55 + (index % 3) * 0.14;
    return car;
  });
  const citizens = [
    [5.2, 7.8, 0xff78bd, Math.PI],
    [19, -5.8, 0x67e3ef, 0],
    [29, 11.5, 0xffcb75, Math.PI],
    [42, -7.2, 0xb78cff, 0],
    [67, 7.2, 0x76dfb0, Math.PI],
    [88, -5.8, 0xff8e70, 0]
  ].map(([x, z, color, facing], index) => {
    const citizen = createCitizen(scene, x, z, color, facing);
    citizen.userData.baseZ = z;
    citizen.userData.baseX = x;
    citizen.userData.direction = index % 2 ? -1 : 1;
    citizen.userData.speed = 0.12 + (index % 3) * 0.025;
    return citizen;
  });
  for (const [x, z] of [[18, -10], [45, 10], [65, -10], [88, 10]]) {
    createLantern(scene, x, z, x % 2 ? 0xffb477 : 0x66eaff);
  }
  for (const [x, z, variant] of [[27, 20, 0], [47, -28, 1], [72, 22, 2], [84, -31, 3]]) {
    const house = createVillageHouse(scene, x, z, variant);
    registerLandmarkCollision(solidRects, cameraBlockers, x, z, 2.15, 1.9, house);
  }
  createPark(scene, 63, -56);
  createToriiGate(scene, 55, -44, 1.15);
  const toriiNeighborhood = [
    [43, -54, 2], [43, -34, 4], [67, -34, 5],
    [55, -68, 6], [55, -24, 7], [73, -66, 0]
  ];
  toriiNeighborhood.forEach(([x, z, variant], index) => {
    const house = index % 2 === 0
      ? createVillageHouse(scene, x, z, variant + 80)
      : createBuilding(scene, x, z, 4.6, 9 + (index % 3) * 2, 4.2, variant + 80);
    if (index % 2 === 1 && z > 0) house.rotation.y = Math.PI;
    registerLandmarkCollision(solidRects, cameraBlockers, x, z, 2.4, 2.2, house);
  });
  const startingHillNorth = createHill(scene, 29, -86, 1.15);
  registerLandmarkCollision(solidRects, cameraBlockers, 29, -86, 15, 12, startingHillNorth);
  const startingHillSouth = createHill(scene, 74, 50, 0.9);
  registerLandmarkCollision(solidRects, cameraBlockers, 74, 50, 12, 9, startingHillSouth);

  // A single, explorable village district sits just beyond the south road.
  const villagePathMaterial = material(0x71665d, { roughness: 0.94, metalness: 0.02 });
  const villagePath = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 15), villagePathMaterial);
  villagePath.rotation.x = -Math.PI / 2;
  villagePath.position.set(50, -0.04, 43.5);
  villagePath.receiveShadow = true;
  scene.add(villagePath);
  const villageSquare = new THREE.Mesh(new THREE.PlaneGeometry(23, 19), material(0x6c625b, { roughness: 0.91, metalness: 0.04 }));
  villageSquare.rotation.x = -Math.PI / 2;
  villageSquare.position.set(50, -0.035, 56.5);
  villageSquare.receiveShadow = true;
  scene.add(villageSquare);

  createToriiGate(scene, 50, 47, 0.92);
  const signCanvas = document.createElement("canvas");
  signCanvas.width = 512;
  signCanvas.height = 192;
  const signContext = signCanvas.getContext("2d");
  signContext.fillStyle = "#243949";
  signContext.fillRect(0, 0, signCanvas.width, signCanvas.height);
  signContext.strokeStyle = "#e6bd78";
  signContext.lineWidth = 10;
  signContext.strokeRect(10, 10, signCanvas.width - 20, signCanvas.height - 20);
  signContext.textAlign = "center";
  signContext.fillStyle = "#fff1cf";
  signContext.font = "700 58px sans-serif";
  signContext.fillText("SAKURA VILLAGE", 256, 88);
  signContext.fillStyle = "#f4c779";
  signContext.font = "600 25px sans-serif";
  signContext.fillText("MARKET / WELL / GARDENS", 256, 143);
  const villageSignTexture = new THREE.CanvasTexture(signCanvas);
  villageSignTexture.colorSpace = THREE.SRGBColorSpace;
  const villageSign = new THREE.Group();
  box(villageSign, 0.12, 2.05, 0.12, 0x59423b, -1.15, 1.02, 0, { roughness: 0.9 });
  box(villageSign, 0.12, 2.05, 0.12, 0x59423b, 1.15, 1.02, 0, { roughness: 0.9 });
  const signBoard = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 1), new THREE.MeshStandardMaterial({ map: villageSignTexture, roughness: 0.78, metalness: 0.04, side: THREE.DoubleSide }));
  signBoard.position.set(0, 2.15, 0.045);
  villageSign.add(signBoard);
  villageSign.position.set(50, 0, 44.7);
  scene.add(villageSign);
  const villageHouseSpots = [[39, 50, 0], [58, 50, 1], [39, 64, 2], [58, 64, 3]];
  villageHouseSpots.forEach(([x, z, variant]) => {
    const house = createVillageHouse(scene, x, z, variant);
    registerLandmarkCollision(solidRects, cameraBlockers, x, z, 2.15, 1.9, house);
  });
  const villageStalls = [
    [44, 59, 0xe36f70],
    [60, 59, 0x55bfc3]
  ];
  villageStalls.forEach(([x, z, color]) => {
    const stall = createVillageMarketStall(scene, x, z, color);
    registerLandmarkCollision(solidRects, cameraBlockers, x, z, 1.55, 0.85, stall);
  });
  const villageWell = createVillageWell(scene, 51, 52);
  registerLandmarkCollision(solidRects, cameraBlockers, 51, 52, 0.9, 0.9, villageWell);
  const villageGarden = createVillageGarden(scene, 30, 66, 5);
  registerLandmarkCollision(solidRects, cameraBlockers, 30, 66, 4.2, 3.2, villageGarden);
  const villagePond = new THREE.Mesh(new THREE.CircleGeometry(2.25, 24), material(0x28758a, { emissive: 0x105268, emissiveIntensity: 0.52, roughness: 0.24, metalness: 0.48 }));
  villagePond.rotation.x = -Math.PI / 2;
  villagePond.scale.set(1.5, 0.82, 1);
  villagePond.position.set(31, -0.015, 53);
  scene.add(villagePond);
  for (let stone = 0; stone < 5; stone += 1) {
    const stepStone = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.12, 7), material(0x9b9285, { roughness: 0.96 }));
    stepStone.position.set(29 + stone * 0.95, 0.01, 53.7 + Math.sin(stone * 1.4) * 0.32);
    scene.add(stepStone);
  }
  const villageTrees = [[30, 45], [35, 59], [63, 68], [68, 47]];
  villageTrees.forEach(([x, z], index) => {
    if (x > 62 && z < 60) return;
    const tree = createTree(scene, x, z, index + 40);
    registerLandmarkCollision(solidRects, cameraBlockers, x, z, 0.78, 0.78, tree);
  });
  for (const [x, z] of [[43, 45], [57, 45], [36, 57], [50, 68]]) createLantern(scene, x, z, 0xffc477);
  for (const [x, z, color] of [[47, 54, 0xffa85b], [55, 54, 0xffcf72], [47, 63, 0x74d9c0], [55, 63, 0xf2839a]]) {
    sphere(scene, 0.18, color, x, 0.19, z, [1.4, 0.75, 1.1], { emissive: color, emissiveIntensity: 0.22 });
  }
  createVillageResident(scene, 46, 56, 0xd56c76, 0x443247);
  createVillageResident(scene, 56, 56, 0x4f9b86, 0x302c3d);

  const extensionFloorMaterial = material(0x171d38, { roughness: 0.44, metalness: 0.38 });
  const extensionStreetMaterial = material(0x11152f, { roughness: 0.31, metalness: 0.56 });
  const extensionDashMaterial = material(0xffb2ca, { emissive: 0xa83260, emissiveIntensity: 0.45 });
  const sharedRoadMaterials = new Set([laneMaterial, sidewalkMat, extensionFloorMaterial, extensionStreetMaterial, extensionDashMaterial]);
  const extensionTiles = new Map();
  const updateExtensionRoad = (playerX) => {
    const tileLength = 90;
    const currentTile = Math.max(0, Math.floor((playerX - WORLD_LENGTH) / tileLength));
    for (let tileIndex = Math.max(0, currentTile - 1); tileIndex <= currentTile + 2; tileIndex += 1) {
      if (extensionTiles.has(tileIndex)) continue;
      const tile = new THREE.Group();
      const centerX = WORLD_LENGTH + tileIndex * tileLength + tileLength / 2;
      const tileFloor = new THREE.Mesh(new THREE.PlaneGeometry(tileLength, 190), extensionFloorMaterial);
      tileFloor.rotation.x = -Math.PI / 2;
      tileFloor.position.set(0, -0.12, -18);
      tileFloor.receiveShadow = true;
      tile.add(tileFloor);
      const tileStreet = new THREE.Mesh(new THREE.PlaneGeometry(tileLength, 10), extensionStreetMaterial);
      tileStreet.rotation.x = -Math.PI / 2;
      tileStreet.position.set(0, -0.08, 0);
      tileStreet.receiveShadow = true;
      tile.add(tileStreet);
      for (const z of [-4.25, 4.25]) {
        const line = new THREE.Mesh(new THREE.BoxGeometry(tileLength, 0.035, 0.045), laneMaterial);
        line.position.set(0, -0.035, z);
        tile.add(line);
      }
      for (let x = -tileLength / 2 + 1.2; x < tileLength / 2; x += 2.3) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.025, 0.055), extensionDashMaterial);
        dash.position.set(x, -0.026, 0);
        tile.add(dash);
      }
      for (const z of [-6, 6]) {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(tileLength, 0.25, 1.7), sidewalkMat);
        curb.position.set(0, 0.03, z);
        curb.receiveShadow = true;
        tile.add(curb);
      }
      const sideRoad = new THREE.Mesh(new THREE.PlaneGeometry(tileLength, 6), extensionStreetMaterial);
      sideRoad.rotation.x = -Math.PI / 2;
      sideRoad.position.set(0, -0.075, 36);
      tile.add(sideRoad);
      const backRoad = new THREE.Mesh(new THREE.PlaneGeometry(tileLength, 6), extensionStreetMaterial);
      backRoad.rotation.x = -Math.PI / 2;
      backRoad.position.set(0, -0.075, -36);
      tile.add(backRoad);
      const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(7, 190), extensionStreetMaterial);
      crossRoad.rotation.x = -Math.PI / 2;
      crossRoad.position.set(0, -0.07, -18);
      tile.add(crossRoad);
      const isVillage = tileIndex % 2 === 1;
      if (isVillage) {
        for (const z of [-18, 18]) {
          const lane = new THREE.Mesh(new THREE.PlaneGeometry(tileLength, 4.4), extensionStreetMaterial);
          lane.rotation.x = -Math.PI / 2;
          lane.position.set(0, -0.073, z);
          tile.add(lane);
        }
        for (const x of [-30, 30]) {
          const lane = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 190), extensionStreetMaterial);
          lane.rotation.x = -Math.PI / 2;
          lane.position.set(x, -0.068, -18);
          tile.add(lane);
        }
        for (const z of [-20.7, -15.3, 15.3, 20.7]) {
          const footpath = new THREE.Mesh(new THREE.PlaneGeometry(tileLength, 0.65), material(0x766b70, { roughness: 0.94 }));
          footpath.rotation.x = -Math.PI / 2;
          footpath.position.set(0, -0.045, z);
          tile.add(footpath);
        }
      }
      tile.userData.solidRects = [];
      tile.userData.cameraBlockers = [];
      const addVillageObstacle = (x, z, halfWidth, halfDepth, object) => {
        const rect = { x: centerX + x, z, halfWidth, halfDepth };
        solidRects.push(rect);
        tile.userData.solidRects.push(rect);
        cameraBlockers.push(object);
        tile.userData.cameraBlockers.push(object);
      };
      const addHouse = (x, z, index, isVillage) => {
        const houseWidth = isVillage ? 4.7 : 5.7;
        const houseDepth = isVillage ? 4.3 : 4.8;
        const house = isVillage
          ? createVillageHouse(tile, x, z, index)
          : createBuilding(tile, x, z, houseWidth, 7 + (index % 5) * 1.5, houseDepth, index);
        const rect = { x: centerX + x, z, halfWidth: houseWidth / 2, halfDepth: houseDepth / 2 };
        solidRects.push(rect);
        tile.userData.solidRects.push(rect);
        const blocker = house.children[0];
        cameraBlockers.push(blocker);
        tile.userData.cameraBlockers.push(blocker);
      };
      if (isVillage) {
        for (const z of [-27, -9, 9, 27]) {
          for (const x of [-39, -21, 21, 39]) addHouse(x, z, tileIndex * 32 + x * 3 + z + 500, true);
        }
      } else {
        for (const x of [-23, -12, 12, 23]) {
          addHouse(x, -17, tileIndex * 4 + x + 25, false);
          addHouse(x, 17, tileIndex * 4 + x + 27, false);
        }
      }
      if (isVillage) {
        const villageEdge = tileIndex % 5 === 4 ? -53 : 53;
        createToriiGate(tile, -21, -43, 1.05);
        createLantern(tile, -26, -16, 0xffc477);
        createLantern(tile, 26, 16, 0xffc477);
        for (const [x, z, color] of [[-6, 43, 0xffb667], [6, 43, 0x78d9e9]]) {
          const stall = createVillageMarketStall(tile, x, z, color);
          addVillageObstacle(x, z, 1.55, 0.9, stall);
        }
        const well = createVillageWell(tile, 0, villageEdge - Math.sign(villageEdge) * 4);
        addVillageObstacle(0, villageEdge - Math.sign(villageEdge) * 4, 1, 1, well);
        const gardenX = villageEdge < 0 ? -23 : 23;
        const garden = createVillageGarden(tile, gardenX, villageEdge, tileIndex);
        addVillageObstacle(gardenX, villageEdge, 4.2, 3.2, garden);
      }
      if (tileIndex % 4 === 2) createPark(tile, -12, -53);
      if (tileIndex % 5 === 4) {
        const riverGrass = new THREE.Mesh(new THREE.PlaneGeometry(tileLength, 16), material(0x245947, { roughness: 0.95 }));
        riverGrass.rotation.x = -Math.PI / 2;
        riverGrass.position.set(0, -0.045, 55);
        tile.add(riverGrass);
        const stream = new THREE.Mesh(new THREE.PlaneGeometry(tileLength, 3.2), new THREE.MeshStandardMaterial({ color: 0x2584a2, emissive: 0x0b4b70, emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.62, transparent: true, opacity: 0.9 }));
        stream.rotation.x = -Math.PI / 2;
        stream.position.set(0, -0.018, 55);
        tile.add(stream);
        tile.userData.flowStrips = [];
        for (let ripple = 0; ripple < 8; ripple += 1) {
          const strip = box(tile, 2.1, 0.018, 0.07, ripple % 2 ? 0x70e8e9 : 0x9bf8eb, -tileLength / 2 + ripple * 11, 0.005, 54.35 + (ripple % 3) * 0.58, { emissive: 0x39bdd2, emissiveIntensity: 0.8, transparent: true, opacity: 0.65 });
          tile.userData.flowStrips.push({ mesh: strip, offset: ripple * 11, lane: (ripple % 3) * 0.58 });
        }
        createBridge(tile, 0, 55);
        const addForestTree = (x, z, seed) => {
          const tree = createTree(tile, x, z, seed);
          const rect = { x: centerX + x, z, halfWidth: 0.78, halfDepth: 0.78 };
          solidRects.push(rect);
          tile.userData.solidRects.push(rect);
          cameraBlockers.push(tree.children[0]);
          tile.userData.cameraBlockers.push(tree.children[0]);
        };
        for (const x of [-37, -27, -17, 17, 27, 37]) {
          addForestTree(x, 46 + (x % 2) * 1.8, tileIndex * 20 + x + 100);
          addForestTree(x, 64 + (x % 2) * 1.5, tileIndex * 20 + x + 130);
        }
        for (let grass = 0; grass < 12; grass += 1) {
          const x = -40 + grass * 7.2;
          sphere(tile, 0.65, grass % 2 ? 0x4e915a : 0x70a95c, x, 0.16, 43 + (grass % 3) * 3, [1.5, 0.35, 0.8], { roughness: 0.96 });
        }
        const nearHill = createHill(tile, -27, 76, 0.78);
        const farHill = createHill(tile, 28, -80, 0.88);
        for (const [x, z, scale, hill] of [[-27, 76, 0.78, nearHill], [28, -80, 0.88, farHill]]) {
          const rect = { x: centerX + x, z, halfWidth: 13 * scale, halfDepth: 10 * scale };
          solidRects.push(rect);
          tile.userData.solidRects.push(rect);
          cameraBlockers.push(hill);
          tile.userData.cameraBlockers.push(hill);
        }
      }
      tile.position.x = centerX;
      scene.add(tile);
      extensionTiles.set(tileIndex, tile);
    }
    for (const [tileIndex, tile] of extensionTiles) {
      if (tileIndex >= currentTile - 2) continue;
      for (const rect of tile.userData.solidRects || []) {
        const rectIndex = solidRects.indexOf(rect);
        if (rectIndex >= 0) solidRects.splice(rectIndex, 1);
      }
      for (const blocker of tile.userData.cameraBlockers || []) {
        const blockerIndex = cameraBlockers.indexOf(blocker);
        if (blockerIndex >= 0) cameraBlockers.splice(blockerIndex, 1);
      }
      scene.remove(tile);
      tile.traverse((object) => {
        if (!object.isMesh) return;
        object.geometry.dispose();
        if (Array.isArray(object.material)) object.material.forEach((entry) => { if (!sharedRoadMaterials.has(entry)) entry.dispose(); });
        else if (!sharedRoadMaterials.has(object.material)) object.material.dispose();
      });
      extensionTiles.delete(tileIndex);
    }
  };

  const animateExtensionWater = (time) => {
    for (const [tileIndex, tile] of extensionTiles) {
      for (const ripple of tile.userData.flowStrips || []) {
        ripple.mesh.position.x = ((time * 0.004 + ripple.offset + 45) % 90) - 45;
        ripple.mesh.position.z = 54.35 + ripple.lane + Math.sin(time / 430 + tileIndex + ripple.offset) * 0.12;
      }
    }
  };

  const cityLightMaterials = new Set();
  for (let index = 0; index < 17; index += 1) {
    if (index === 1 || index === 6) continue;
    const x = index * 6.1 + 1.5;
    const z = index % 2 ? -6.1 : 6.3;
    const tree = createTree(scene, x, z, index);
    solidRects.push({ x, z, halfWidth: 0.46, halfDepth: 0.46 });
    cameraBlockers.push(tree.children[0]);
  }
  const temple = createTemple(scene, 11, -7.5);
  registerLandmarkCollision(solidRects, cameraBlockers, 11, -7.5, 1.7, 1.15, temple);
  for (let step = 0; step < 3; step += 1) {
    box(scene, 2.6 - step * 0.22, 0.16, 0.42, 0x81717a, 11, 0.08 + step * 0.15, -5.95 - step * 0.42, { roughness: 0.86 });
  }
  createLantern(scene, 8.65, -5.7, 0xffc477);
  createLantern(scene, 13.35, -5.7, 0xffc477);
  const castle = createCastle(scene, 10.5, -13.8);
  registerLandmarkCollision(solidRects, cameraBlockers, 10.5, -13.8, 2.9, 2.4, castle);
  for (let step = 0; step < 4; step += 1) {
    box(scene, 3.5 - step * 0.28, 0.16, 0.42, 0x68707e, 10.5, 0.08 + step * 0.13, -10.95 - step * 0.44, { roughness: 0.87 });
  }
  createLantern(scene, 7.7, -10.8, 0xffd178);
  createLantern(scene, 13.3, -10.8, 0xffd178);
  const tower = createTower(scene, 8.3, -23.5);
  registerLandmarkCollision(solidRects, cameraBlockers, 8.3, -23.5, 0.6, 0.6, tower);
  const shoppingLanterns = createShoppingStreet(scene, (x, z, halfWidth, halfDepth, object) => registerLandmarkCollision(solidRects, cameraBlockers, x, z, halfWidth, halfDepth, object));
  createOldTownPlaza(scene, 3.35, -4.25);
  const shrine = createShrine(scene, 91, -2.2, (x, z, halfWidth, halfDepth, object) => registerLandmarkCollision(solidRects, cameraBlockers, x, z, halfWidth, halfDepth, object));
  cameraBlockers.push(...shrine.lanterns);
  const billboard = createHeroBillboard(scene, 15, 3.7);
  registerLandmarkCollision(solidRects, cameraBlockers, 15, 3.7, 1.5, 0.55, billboard);
  createBridge(scene, 38, 9.4);
  createPark(scene, 38, 14.1);
  createBridge(scene, 15, -19.2);
  solidRects.push(
    { x: 10.55, z: -19.2, halfWidth: 2.05, halfDepth: 1.1 },
    { x: 19.45, z: -19.2, halfWidth: 2.05, halfDepth: 1.1 }
  );
  for (const [x, z] of [[33, 14.1], [43, 14.1], [38, 17.7]]) solidRects.push({ x, z, halfWidth: 0.46, halfDepth: 0.46 });

  const locations = [
    { id: "village", name: "Sakura Village", x: 50, z: 56, radius: 6.5, description: "Pass through the torii into a living village square with family homes, a market, a well, a garden and a pond.", objective: "Explore the village and search the market square." },
    { id: "castle", name: "Ancient Castle", x: 8, z: -11.7, radius: 4.8, description: "A lantern-lit stronghold watching over old Nagoya.", objective: "Explore the castle entrance." },
    { id: "temple", name: "Ancient Temple", x: 11, z: -4, radius: 4.8, description: "A peaceful wooden hall shelters a quiet, mysterious energy.", objective: "Investigate the temple grounds." },
    { id: "shopping", name: "Traditional Shopping Street", x: 3.35, z: -4.3, radius: 4.8, description: "Paper lanterns glow over the lively heart of the old city.", objective: "Find someone who knows about the strange signal." },
    { id: "modern", name: "Future District", x: 9.8, z: -23.5, radius: 5, description: "Blue-lit towers and neon signs mark modern Nagoya.", objective: "Investigate the signal near the towers." },
    { id: "park", name: "Cherry Blossom Park", x: 38, z: 12.2, radius: 6, description: "A quiet garden, pond and blossom trees sit beyond the riverside bridge.", objective: "Search the park for clues." },
    { id: "shrine", name: "Old Shrine", x: 91, z: 1.05, radius: 5, description: "Beyond the torii, an old shrine hums with an unfamiliar energy.", objective: "Search the shrine grounds." }
  ];
  const locationMarkers = locations.map((location) => {
    const marker = createLocationMarker(location);
    scene.add(marker);
    return { id: location.id, marker };
  });
  const lanterns = [
    ...shoppingLanterns,
    createLantern(scene, 8.65, -5.7, 0xffc477),
    createLantern(scene, 13.35, -5.7, 0xffc477),
    createLantern(scene, 5.1, -10.8, 0xffd178),
    createLantern(scene, 9.9, -10.8, 0xffd178),
    ...shrine.lanterns
  ];

  const hero = createHeroModel();
  hero.position.set(115 * UNIT, 0, 0);
  hero.traverse((object) => {
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });
  scene.add(hero);
  const heroTwo = createHeroModel(true);
  heroTwo.position.set(115 * UNIT, 0, 2);
  heroTwo.visible = false;
  heroTwo.traverse((object) => { if (object.isMesh) { object.castShadow = true; object.receiveShadow = true; } });
  scene.add(heroTwo);
  const villain = createVillain();
  scene.add(villain);

  const petalPositions = new Float32Array(54 * 3);
  for (let index = 0; index < 54; index += 1) {
    petalPositions[index * 3] = Math.sin(index * 12.17) * 9;
    petalPositions[index * 3 + 1] = 0.4 + (index * 7 % 41) / 8;
    petalPositions[index * 3 + 2] = Math.cos(index * 8.23) * 7;
  }
  const petalOffsets = petalPositions.slice();
  const petalGeometry = new THREE.BufferGeometry();
  petalGeometry.setAttribute("position", new THREE.BufferAttribute(petalPositions, 3));
  petalGeometry.setDrawRange(0, 27);
  const petals = new THREE.Points(petalGeometry, new THREE.PointsMaterial({ color: 0xffa8d4, size: 0.105, transparent: true, opacity: 0.72, depthWrite: false, sizeAttenuation: true }));
  scene.add(petals);

  const snowPositions = new Float32Array(220 * 3);
  const snowOffsets = new Float32Array(220 * 3);
  for (let index = 0; index < 220; index += 1) {
    snowOffsets[index * 3] = (index * 37 % 260) / 10 - 13;
    snowOffsets[index * 3 + 1] = (index * 23 % 86) / 10 + 0.5;
    snowOffsets[index * 3 + 2] = (index * 53 % 140) / 10 - 18;
  }
  const snowGeometry = new THREE.BufferGeometry();
  snowGeometry.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
  const snow = new THREE.Points(snowGeometry, new THREE.PointsMaterial({
    color: 0xd8f4ff,
    size: 0.12,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    sizeAttenuation: true
  }));
  snow.visible = false;
  scene.add(snow);

  const rainPositions = new Float32Array(160 * 2 * 3);
  const rainOffsets = new Float32Array(160 * 3);
  for (let index = 0; index < 160; index += 1) {
    rainOffsets[index * 3] = (index * 47 % 280) / 10 - 14;
    rainOffsets[index * 3 + 1] = (index * 31 % 100) / 10;
    rainOffsets[index * 3 + 2] = (index * 67 % 220) / 10 - 11;
  }
  const rainGeometry = new THREE.BufferGeometry();
  rainGeometry.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
  const rain = new THREE.LineSegments(rainGeometry, new THREE.LineBasicMaterial({
    color: 0x9beaff,
    transparent: true,
    opacity: 0.52,
    depthWrite: false
  }));
  rain.visible = false;
  scene.add(rain);

  const mistPositions = new Float32Array(90 * 3);
  for (let index = 0; index < 90; index += 1) {
    mistPositions[index * 3] = (index * 17 % 110) - 5;
    mistPositions[index * 3 + 1] = 0.5 + (index * 11 % 28) / 4;
    mistPositions[index * 3 + 2] = -18 + (index * 29 % 70) / 3.5;
  }
  const mistGeometry = new THREE.BufferGeometry();
  mistGeometry.setAttribute("position", new THREE.BufferAttribute(mistPositions, 3));
  const mist = new THREE.Points(mistGeometry, new THREE.PointsMaterial({
    color: 0xb9e8ff,
    size: 0.055,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    sizeAttenuation: true
  }));
  scene.add(mist);

  const shardMap = new Map();
  const enemyMap = new Map();
  const energyPointMap = new Map();
  const energyWaveMap = new Map();
  const energyBarrierMap = new Map();
  const bursts = [];
  let currentShards = [];
  let currentEnemies = [];
  let lastPreviewRender = 0;
  let smoothedHeading = Math.PI;
  let smoothedStride = 0;
  let celebrationMode = false;
  let smoothedLean = 0;

  const previewRenderer = makeRenderer(previewCanvas, { antialias: false, alpha: false, pixelRatio: 1 });
  const previewScene = new THREE.Scene();
  previewScene.background = new THREE.Color(0x762d70);
  previewScene.fog = new THREE.Fog(0x762d70, 7, 20);
  const previewCamera = new THREE.PerspectiveCamera(33, 1, 0.1, 30);
  previewCamera.position.set(0.24, 1.7, 5.5);
  previewCamera.lookAt(0, 0.95, 0);
  previewScene.add(new THREE.HemisphereLight(0xffddf0, 0x2d2154, 2.5));
  const previewKey = new THREE.DirectionalLight(0xffd4e6, 3.8);
  previewKey.position.set(-3, 6, 5);
  previewScene.add(previewKey);
  const previewRim = new THREE.PointLight(0x50edff, 60, 10, 2);
  previewRim.position.set(2.5, 2.7, -1);
  previewScene.add(previewRim);
  const previewMoon = new THREE.Mesh(new THREE.SphereGeometry(1.0, 24, 18), new THREE.MeshBasicMaterial({ color: 0xf66c98 }));
  previewMoon.position.set(1.05, 2.15, -2.3);
  previewScene.add(previewMoon);
  const previewGround = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), material(0x221d49));
  previewGround.rotation.x = -Math.PI / 2;
  previewGround.position.y = -0.05;
  previewScene.add(previewGround);
  for (let index = 0; index < 8; index += 1) {
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.35 + index % 3 * 0.14, 0.7 + index % 4 * 0.34, 0.32), material(index % 2 ? 0x252b66 : 0x31264e, { emissive: index % 2 ? 0x164b82 : 0x691c4c, emissiveIntensity: 0.55 }));
    block.position.set(-2.25 + index * 0.64, block.geometry.parameters.height / 2, -1.6 - index % 2 * 0.25);
    previewScene.add(block);
  }
  const previewHero = createHeroModel();
  previewHero.position.z = 0.25;
  previewHero.traverse((object) => {
    if (object.isMesh) object.castShadow = true;
  });
  previewScene.add(previewHero);

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const width = Math.max(1, bounds.width);
    const height = Math.max(1, bounds.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const previewBounds = previewCanvas.getBoundingClientRect();
    previewRenderer.setSize(Math.max(1, previewBounds.width), Math.max(1, previewBounds.height), false);
    previewCamera.aspect = Math.max(1, previewBounds.width) / Math.max(1, previewBounds.height);
    previewCamera.updateProjectionMatrix();
  }

  function makeShard(shard, index) {
    const group = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: 0xff76d2, emissive: 0xff39b5, emissiveIntensity: 2.2, metalness: 0.45, roughness: 0.18 }));
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), new THREE.MeshBasicMaterial({ color: 0xffe9ff }));
    group.add(outer, core);
    const shardHeight = Number.isFinite(shard.y) ? Math.max(0.65, (470 - shard.y) * UNIT) : 0.8 + index % 2 * 0.55;
    group.position.set(shard.x * UNIT, shardHeight, shard.z ?? (index % 3 === 0 ? -0.35 : 0.25));
    scene.add(group);
    shardMap.set(shard, group);
    return group;
  }

  function makeEnemy(enemy) {
    const group = createShadow();
    group.position.set(enemy.x * UNIT, 0, enemy.z ?? (enemy.homeX % 2 ? -0.48 : 0.42));
    scene.add(group);
    enemyMap.set(enemy, group);
    return group;
  }

  function removeMissing(map, active) {
    for (const [key, group] of map) {
      if (active.includes(key)) continue;
      scene.remove(group);
      map.delete(key);
    }
  }

  function syncObjects(shards, enemies) {
    currentShards = shards;
    currentEnemies = enemies;
    removeMissing(shardMap, shards);
    removeMissing(enemyMap, enemies);
    shards.forEach((shard, index) => {
      const group = shardMap.get(shard) || makeShard(shard, index);
      group.visible = !shard.taken;
    });
    enemies.forEach((enemy) => {
      const group = enemyMap.get(enemy) || makeEnemy(enemy);
      group.visible = enemy.alive || (enemy.hitAt > 0 && performance.now() - enemy.hitAt < 340);
    });
  }

  function removeChallengeVisuals(map, activeIds) {
    for (const [id, group] of map) {
      if (activeIds.has(id)) continue;
      scene.remove(group);
      group.traverse((object) => {
        if (!object.isMesh) return;
        object.geometry.dispose();
        if (Array.isArray(object.material)) object.material.forEach((entry) => entry.dispose());
        else object.material.dispose();
      });
      map.delete(id);
    }
  }

  function syncChallenge(challenge) {
    const challengeShown = challenge && challenge.villainState !== "IDLE";
    const points = challengeShown ? challenge.points : [];
    const waves = challenge?.waves || [];
    const barriers = challenge?.barriers || [];
    const pointIds = new Set(points.map((point) => point.id));
    const waveIds = new Set(waves.map((wave) => wave.id));
    const barrierIds = new Set(barriers.map((barrier) => barrier.id));
    removeChallengeVisuals(energyPointMap, pointIds);
    removeChallengeVisuals(energyWaveMap, waveIds);
    removeChallengeVisuals(energyBarrierMap, barrierIds);
    points.forEach((point) => {
      let visual = energyPointMap.get(point.id);
      if (!visual) {
        visual = createEnergyPoint(point);
        energyPointMap.set(point.id, visual);
        scene.add(visual);
      }
    });
    waves.forEach((wave) => {
      let visual = energyWaveMap.get(wave.id);
      if (!visual) {
        visual = createEnergyWave(wave);
        energyWaveMap.set(wave.id, visual);
        scene.add(visual);
      }
    });
    barriers.forEach((barrier) => {
      let visual = energyBarrierMap.get(barrier.id);
      if (!visual) {
        visual = createEnergyBarrier(barrier);
        energyBarrierMap.set(barrier.id, visual);
        scene.add(visual);
      }
    });
  }

  function resolveMovement(player, deltaX, deltaZ) {
    const radius = 0.38;
    let x = player.x * UNIT;
    let z = player.z || 0;
    const startX = x;
    const startZ = z;
    const blocked = (candidateX, candidateZ) => {
      if (candidateX < radius || candidateZ < -112 || candidateZ > 74) return true;
      return solidRects.some((rect) => Math.abs(candidateX - rect.x) < rect.halfWidth + radius && Math.abs(candidateZ - rect.z) < rect.halfDepth + radius);
    };
    if (!blocked(x + deltaX, z)) x += deltaX;
    else if (Math.abs(deltaX) > 0.001) {
      const obstacles = solidRects.filter((rect) => Math.abs(x + deltaX - rect.x) < rect.halfWidth + radius && Math.abs(z - rect.z) < rect.halfDepth + radius);
      for (const rect of obstacles) {
        const preferred = z >= rect.z ? 1 : -1;
        const nudge = Math.min(0.18, Math.max(0.045, Math.abs(deltaX) * 0.7));
        const side = [preferred, -preferred].find((direction) => !blocked(x, z + direction * nudge));
        if (side) { z += side * nudge; break; }
      }
      if (!blocked(x + deltaX, z)) x += deltaX;
    }
    if (!blocked(x, z + deltaZ)) z += deltaZ;
    else if (Math.abs(deltaZ) > 0.001) {
      const obstacles = solidRects.filter((rect) => Math.abs(x - rect.x) < rect.halfWidth + radius && Math.abs(z + deltaZ - rect.z) < rect.halfDepth + radius);
      for (const rect of obstacles) {
        const preferred = x >= rect.x ? 1 : -1;
        const nudge = Math.min(0.18, Math.max(0.045, Math.abs(deltaZ) * 0.7));
        const side = [preferred, -preferred].find((direction) => !blocked(x + direction * nudge, z));
        if (side) { x += side * nudge; break; }
      }
      if (!blocked(x, z + deltaZ)) z += deltaZ;
    }
    player.x = x / UNIT;
    player.z = z;
    return { x: x - startX, z: z - startZ };
  }

  function getNearbyLocation(player) {
    const playerX = (player.x + player.width / 2) * UNIT;
    const playerZ = player.z || 0;
    let closest = null;
    for (const location of locations) {
      const distance = Math.hypot(playerX - location.x, playerZ - location.z);
      if (distance <= location.radius && (!closest || distance < closest.distance)) closest = { ...location, distance };
    }
    return closest;
  }

  function getNearbyEnergyPoint(player, points) {
    const playerX = (player.x + player.width / 2) * UNIT;
    const playerZ = player.z || 0;
    let closest = null;
    for (const point of points || []) {
      if (point.activated) continue;
      const distance = Math.hypot(playerX - point.x, playerZ - point.z);
      if (distance <= Math.max(4.2, point.interactionRadius || 2.15) && (!closest || distance < closest.distance)) closest = { ...point, distance };
    }
    return closest;
  }

  function getLocationById(id) {
    return locations.find((location) => location.id === id) || null;
  }

  function spawnBurst(x, y, color, count) {
    const tint = new THREE.Color(color);
    for (let index = 0; index < count; index += 1) {
      const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.055 + Math.random() * 0.045, 0), new THREE.MeshBasicMaterial({ color: tint, transparent: true, blending: THREE.AdditiveBlending }));
      mesh.position.set(x * UNIT, y * UNIT, (Math.random() - 0.5) * 0.45);
      const angle = Math.PI * 2 * index / count;
      mesh.userData.velocity = new THREE.Vector3(Math.cos(angle) * (0.6 + Math.random() * 0.6), 0.8 + Math.random() * 0.8, Math.sin(angle) * 0.85);
      mesh.userData.life = 0.72;
      scene.add(mesh);
      bursts.push(mesh);
    }
  }

  function smoothCameraLookAt(target, elapsed, speed) {
    cameraCurrentQuaternion.copy(camera.quaternion);
    camera.lookAt(target);
    cameraTargetQuaternion.copy(camera.quaternion);
    camera.quaternion.copy(cameraCurrentQuaternion).slerp(cameraTargetQuaternion, 1 - Math.exp(-elapsed * speed));
  }

  function render(state) {
    const elapsed = Math.min(state.delta || 16, 40) / 1000;
    const time = state.time || 0;
    syncObjects(state.shards, state.enemies);
    syncChallenge(state.challenge);
    updateExtensionRoad(state.player.x * UNIT);
    animateExtensionWater(time);
    const heroElevation = Math.max(0, (470 - (state.player.y + state.player.height)) * UNIT);
    const heroX = (state.player.x + state.player.width / 2) * UNIT;
    const heroZ = state.player.z || 0;
    const weatherMode = state.weatherMode === "snow" || state.weatherMode === "rain" ? state.weatherMode : "sakura";
    hero.position.set(heroX, heroElevation + Math.sin(time / 175) * (state.player.onGround ? 0.025 : 0), heroZ);
    const targetHeading = state.player.heading ?? Math.PI;
    const headingDelta = Math.atan2(Math.sin(targetHeading - smoothedHeading), Math.cos(targetHeading - smoothedHeading));
    smoothedHeading += headingDelta * (1 - Math.exp(-elapsed * 12));
    hero.rotation.y = smoothedHeading;
    const movement = Math.hypot(state.player.velocityX || 0, state.player.velocityZ || 0);
    const targetStride = Math.min(1, movement / 2.5);
    smoothedStride += (targetStride - smoothedStride) * (1 - Math.exp(-elapsed * 10));
    const targetLean = THREE.MathUtils.clamp((state.player.velocityX || 0) * 0.012, -0.075, 0.075);
    smoothedLean += (targetLean - smoothedLean) * (1 - Math.exp(-elapsed * 8));
    hero.rotation.z = smoothedLean;
    hero.userData.body.rotation.z = Math.sin(time / 420) * 0.025 - smoothedLean * 0.3;
    hero.userData.head.rotation.z = Math.sin(time / 850) * 0.018 - smoothedLean * 0.14;
    const stride = Math.sin(time / (state.player.running ? 48 : 78)) * smoothedStride * 0.7;
    hero.userData.legs[0].rotation.z = stride;
    hero.userData.legs[1].rotation.z = -stride;
    hero.userData.arms[0].rotation.z = -stride * 0.6;
    hero.userData.arms[1].rotation.z = stride * 0.6;
    const attackProgress = state.player.attackTime > 0 ? 1 - state.player.attackTime / 260 : 0;
    const attackSwing = state.player.attackTime > 0 ? Math.sin(attackProgress * Math.PI) : 0;
    hero.userData.arms[1].rotation.x = -1.55 * attackSwing + Math.sin(time / 52) * smoothedStride * 0.12;
    hero.userData.arms[1].rotation.z = stride * 0.6 - attackSwing * 0.42;
    hero.userData.sword.rotation.z = -0.28 + attackSwing * 0.42;
    hero.userData.slash.visible = state.player.attackTime > 0;
    hero.userData.slash.scale.setScalar(0.75 + state.player.attackTime / 650);
    hero.userData.slash.material.opacity = Math.min(1, state.player.attackTime / 90);
    if (state.celebration || celebrationMode) {
      const beat = time / 120;
      hero.position.y += 0.1 + Math.abs(Math.sin(beat)) * 0.16;
      hero.rotation.z = Math.sin(beat) * 0.16;
      hero.userData.body.rotation.y = Math.sin(beat) * 0.24;
      hero.userData.legs[0].rotation.z = Math.sin(beat) * 0.82;
      hero.userData.legs[1].rotation.z = -Math.sin(beat) * 0.82;
      hero.userData.arms[0].rotation.z = 0.55 + Math.sin(beat + Math.PI) * 0.72;
      hero.userData.arms[1].rotation.z = -0.55 + Math.sin(beat) * 0.72;
      hero.userData.arms[0].rotation.x = Math.sin(beat) * 0.48;
      hero.userData.arms[1].rotation.x = Math.sin(beat + Math.PI) * 0.48;
    }
    hero.visible = state.cameraView !== "FPP" && !(state.player.invulnerable > 0 && Math.floor(time / 90) % 2 === 0);

    const coOpPlayer = state.gameMode && state.gameMode !== "single" ? state.playerTwo : null;
    heroTwo.visible = Boolean(coOpPlayer);
    if (coOpPlayer) {
      const secondElevation = Math.max(0, (470 - (coOpPlayer.y + coOpPlayer.height)) * UNIT);
      heroTwo.position.set((coOpPlayer.x + coOpPlayer.width / 2) * UNIT, secondElevation + Math.sin(time / 175) * (coOpPlayer.onGround ? 0.025 : 0), coOpPlayer.z || 0);
      heroTwo.rotation.y = coOpPlayer.heading ?? Math.PI;
      const secondStride = Math.sin(time / (coOpPlayer.running ? 48 : 78)) * Math.min(1, Math.hypot(coOpPlayer.velocityX || 0, coOpPlayer.velocityZ || 0) / 2.5) * 0.7;
      heroTwo.userData.legs[0].rotation.z = secondStride;
      heroTwo.userData.legs[1].rotation.z = -secondStride;
      heroTwo.userData.arms[0].rotation.z = -secondStride * 0.6;
      heroTwo.userData.arms[1].rotation.z = secondStride * 0.6;
      heroTwo.userData.slash.visible = coOpPlayer.attackTime > 0;
      heroTwo.userData.slash.scale.setScalar(0.75 + coOpPlayer.attackTime / 650);
      heroTwo.userData.slash.material.opacity = Math.min(1, coOpPlayer.attackTime / 90);
      heroTwo.visible = !(coOpPlayer.invulnerable > 0 && Math.floor(time / 90) % 2 === 0);
    }

    const challenge = state.challenge;
    const villainActive = challenge && ["INTRO", "CHALLENGE", "DEFEATED", "ENDING"].includes(challenge.villainState);
    villain.visible = Boolean(villainActive);
    if (villainActive) {
      const introProgress = challenge.villainState === "INTRO" ? Math.min(1, Math.max(0, (time - challenge.introStartedAt) / 1000)) : 1;
      const villainPosition = challenge.villainPosition || { x: 10.5, z: -16.4 };
      villain.position.set(villainPosition.x, Math.sin(time / 480) * 0.08, villainPosition.z);
      villain.rotation.y = Math.sin(time / 1500) * 0.08;
      villain.scale.setScalar(challenge.villainState === "DEFEATED" ? 0.58 : 0.18 + introProgress * 0.82);
      villain.userData.halo.rotation.y = time / 1250;
      villain.userData.aura.material.opacity = 0.1 + Math.sin(time / 280) * 0.025;
      villain.userData.core.material.emissiveIntensity = 2.8 + Math.sin(time / 210) * 0.7;
      const reacting = time < (challenge.reactionUntil || 0);
      villain.userData.body.material.emissive.setHex(reacting ? 0x35206f : 0x180a31);
      villain.userData.body.material.emissiveIntensity = reacting ? 1.8 : 0.55;
      villain.userData.light.intensity = (challenge.villainState === "INTRO" ? 34 : 16) * introProgress;
      villainLight.position.set(villain.position.x, 2.8, villain.position.z);
      villainLight.intensity = (challenge.villainState === "INTRO" ? 45 : 12) * introProgress;
      if (challenge.villainState === "ENDING") villain.scale.setScalar(Math.max(0, 1 - Math.min(1, challenge.endingProgress || 0)));
    } else {
      villainLight.intensity = 0;
    }

    state.shards.forEach((shard, index) => {
      const group = shardMap.get(shard);
      if (!group) return;
      group.position.y = 0.8 + index % 2 * 0.55 + Math.sin(time / 270 + index * 1.6) * 0.12;
      group.rotation.y = time / 520 + index;
      group.rotation.x = Math.sin(time / 620 + index) * 0.18;
    });
    state.enemies.forEach((enemy) => {
      const group = enemyMap.get(enemy);
      if (!group) return;
      const impactAge = enemy.hitAt > 0 ? time - enemy.hitAt : Infinity;
      const impactProgress = Math.min(1, Math.max(0, impactAge / 340));
      const impactActive = !enemy.alive && impactAge < 340;
      group.visible = enemy.alive || impactActive;
      if (!group.visible) return;
      const hitPush = impactActive ? Math.sin(impactProgress * Math.PI * 0.72) * 0.48 : 0;
      group.position.x = enemy.x * UNIT + (enemy.hitDirectionX || 0) * hitPush;
      group.position.z = (enemy.z ?? (enemy.homeX % 2 ? -0.48 : 0.42)) + (enemy.hitDirectionZ || 0) * hitPush;
      group.position.y = Math.sin(time / 210 + enemy.phase) * 0.035 + (impactActive ? Math.sin(impactProgress * Math.PI) * 0.24 : 0);
      group.rotation.y = impactActive ? (enemy.hitDirectionX || 1) * impactProgress * 0.8 : Math.sin(time / 500 + enemy.phase) * 0.08;
      group.rotation.z = impactActive ? -(enemy.hitDirectionX || 1) * Math.sin(impactProgress * Math.PI) * 0.24 : 0;
      group.scale.setScalar(impactActive ? 1 - impactProgress * 0.72 : 1);
      group.userData.body.material.emissive.setHex(impactActive ? (impactProgress < 0.34 ? 0xffc45c : 0x55203e) : 0x000000);
    });
    for (const point of challenge?.points || []) {
      const visual = energyPointMap.get(point.id);
      if (!visual) continue;
      const color = point.activated ? 0x67ffe0 : 0x69c8ff;
      visual.userData.ring.material.color.setHex(color);
      visual.userData.disk.material.color.setHex(point.activated ? 0x34cbb5 : 0x49718f);
      visual.userData.disk.material.opacity = point.activated ? 0.42 : 0.22;
      visual.userData.ring.rotation.z = time / 1100;
      visual.userData.beacon.rotation.y = time / 680;
      visual.userData.beacon.position.y = 0.58 + Math.sin(time / 320 + point.id) * 0.13;
      visual.userData.beacon.scale.setScalar(point.activated ? 1.1 : 0.74 + Math.sin(time / 280 + point.id) * 0.12);
      visual.userData.light.intensity = point.activated ? 8 : 2.2 + Math.sin(time / 300 + point.id) * 0.8;
    }
    for (const wave of challenge?.waves || []) {
      const visual = energyWaveMap.get(wave.id);
      if (!visual) continue;
      const warning = wave.warning > 0;
      visual.userData.warning.visible = warning;
      visual.userData.warning.scale.setScalar(warning ? 1.9 + Math.sin(time / 85) * 0.12 : 0.001);
      visual.userData.warning.material.opacity = warning ? 0.12 + Math.sin(time / 85) * 0.06 : 0;
      visual.userData.ring.visible = !warning;
      visual.userData.ring.scale.setScalar(Math.max(0.05, wave.radius));
      visual.userData.ring.material.opacity = warning ? 0 : Math.max(0, 1 - wave.radius / 12);
    }
    for (const barrier of challenge?.barriers || []) {
      const visual = energyBarrierMap.get(barrier.id);
      if (!visual) continue;
      visual.rotation.y = Math.sin(time / 650 + barrier.id) * 0.18;
      visual.userData.wall.material.opacity = 0.12 + Math.sin(time / 170 + barrier.id) * 0.07;
      visual.userData.frameMaterial.opacity = 0.48 + Math.sin(time / 210 + barrier.id) * 0.22;
    }
    const restorationProgress = Math.max(0, Math.min(1, challenge?.restorationProgress || 0));
    const daylight = 0.5 + 0.45 * Math.sin(time / 42000);
    const nightGlow = 1 - daylight;
    lanterns.forEach((lantern, index) => {
      lantern.userData.glass.emissiveIntensity = 1 + Math.sin(time / 310 + index * 1.7) * 0.2 + nightGlow * 0.32 + restorationProgress * 0.9;
    });
    const nearbyLocationId = state.nearbyLocation?.id;
    for (const locationMarker of locationMarkers) {
      const visible = locationMarker.id === nearbyLocationId;
      locationMarker.marker.visible = visible;
      if (!visible) continue;
      const pulse = 0.5 + 0.5 * Math.sin(time / 300);
      locationMarker.marker.userData.ring.material.opacity = 0.42 + pulse * 0.28;
      locationMarker.marker.userData.ring.scale.setScalar(0.94 + pulse * 0.09);
      locationMarker.marker.userData.disc.material.opacity = 0.055 + pulse * 0.035;
    }
    const petalAttribute = petalGeometry.getAttribute("position");
    for (let index = 0; index < petalAttribute.count; index += 1) {
      const baseY = petalOffsets[index * 3 + 1];
      petalAttribute.setXYZ(
        index,
        heroX + petalOffsets[index * 3] + Math.sin(time / 1000 + index) * 0.35,
        0.2 + (baseY - time / 1700 * (0.55 + index % 4 * 0.08) + 7.5) % 7.5,
        heroZ + petalOffsets[index * 3 + 2] + Math.cos(time / 1300 + index * 0.7) * 0.24
      );
    }
    petalAttribute.needsUpdate = true;
    petals.visible = weatherMode === "sakura";
    snow.visible = weatherMode === "snow";
    rain.visible = weatherMode === "rain";
    if (weatherMode === "snow") {
      const snowAttribute = snowGeometry.getAttribute("position");
      for (let index = 0; index < snowAttribute.count; index += 1) {
        const fall = ((snowOffsets[index * 3 + 1] - time / 1000 * 1.2) % 8.6 + 8.6) % 8.6;
        snowAttribute.setXYZ(
          index,
          heroX + snowOffsets[index * 3] + Math.sin(time / 950 + index) * 0.34,
          fall + 1.3,
          heroZ + snowOffsets[index * 3 + 2] + Math.cos(time / 1200 + index * 0.7) * 0.24
        );
      }
      snowAttribute.needsUpdate = true;
    }
    if (weatherMode === "rain") {
      const rainAttribute = rainGeometry.getAttribute("position");
      for (let index = 0; index < rainOffsets.length / 3; index += 1) {
        const fall = ((rainOffsets[index * 3 + 1] - time / 1000 * 12) % 10 + 10) % 10;
        const x = heroX + rainOffsets[index * 3] + Math.sin(time / 520 + index) * 0.16;
        const z = heroZ + rainOffsets[index * 3 + 2];
        rainAttribute.setXYZ(index * 2, x, fall + 0.85, z);
        rainAttribute.setXYZ(index * 2 + 1, x - 0.12, fall, z);
      }
      rainAttribute.needsUpdate = true;
    }
    animatedCars.forEach((car) => {
      const span = 96;
      const x = car.userData.baseX + car.userData.direction * (((time / 1000 * car.userData.speed) + car.userData.baseX) % span);
      car.position.x = ((x + 4) % (span + 8)) + (x < -4 ? span : 0) - 4;
      car.position.y = 0.015 + Math.abs(Math.sin(time / 260 + car.userData.baseX)) * 0.018;
      car.rotation.y = car.userData.direction > 0 ? 0 : Math.PI;
      car.children.forEach((wheel) => {
        if (wheel.geometry?.type === "CylinderGeometry") wheel.rotation.z = time / 260 * car.userData.direction;
      });
    });
    citizens.forEach((citizen, index) => {
      const wave = Math.sin(time / (1600 + index * 180) + index);
      citizen.position.x = citizen.userData.baseX + wave * 1.35;
      citizen.position.z = citizen.userData.baseZ + Math.cos(time / (1900 + index * 170) + index) * 0.42;
      citizen.rotation.y = citizen.position.x > citizen.userData.baseX ? 0 : Math.PI;
      citizen.userData.legs[0].rotation.z = Math.sin(time / (180 - index * 8)) * 0.34;
      citizen.userData.legs[1].rotation.z = -Math.sin(time / (180 - index * 8)) * 0.34;
      citizen.position.y = Math.abs(Math.sin(time / 320 + index)) * 0.025;
    });
    const mistAttribute = mistGeometry.getAttribute("position");
    for (let index = 0; index < mistAttribute.count; index += 1) {
      const x = mistPositions[index * 3] + ((time / 9000 + index * 0.07) % 12);
      const y = mistPositions[index * 3 + 1] + Math.sin(time / 1600 + index) * 0.12;
      const z = mistPositions[index * 3 + 2] + Math.cos(time / 2100 + index) * 0.18;
      mistAttribute.setXYZ(index, x, y, z);
    }
    mistAttribute.needsUpdate = true;
    mist.material.opacity = 0.18 + nightGlow * 0.16;
    cityAmbient.intensity = 1.65 + daylight * 0.32 + restorationProgress * 0.9;
    keyLight.intensity = 2.6 + daylight * 0.65 + restorationProgress * 1.1;
    neonFill.intensity = 54 + nightGlow * 20 + restorationProgress * 82;
    pinkFill.intensity = 70 + nightGlow * 24 + restorationProgress * 75;
    gateFill.intensity = 82 + nightGlow * 20 + restorationProgress * 83;
    cycleSkyColor.copy(originalSkyColor).lerp(daylightSkyColor, daylight * 0.72);
    cycleFogColor.copy(originalFogColor).lerp(daylightFogColor, daylight * 0.52);
    if (weatherMode === "snow") {
      cycleSkyColor.lerp(snowSkyColor, 0.38);
      cycleFogColor.lerp(snowFogColor, 0.52);
    } else if (weatherMode === "rain") {
      cycleSkyColor.lerp(rainSkyColor, 0.48);
      cycleFogColor.lerp(rainFogColor, 0.62);
    }
    scene.fog.near = weatherMode === "rain" ? 27 : 37;
    scene.fog.far = weatherMode === "rain" ? 82 : 105;
    scene.background.copy(cycleSkyColor).lerp(restoredSkyColor, restorationProgress);
    scene.fog.color.copy(cycleFogColor).lerp(restoredFogColor, restorationProgress);
    backdrop.sky.material.color.copy(nightBackdropColor).lerp(sunsetBackdropColor, daylight);
    if (weatherMode === "snow") backdrop.sky.material.color.lerp(snowBackdropColor, 0.7);
    if (weatherMode === "rain") backdrop.sky.material.color.lerp(rainBackdropColor, 0.9);
    backdrop.moon.material.color.copy(nightMoonColor).lerp(dayMoonColor, daylight * 0.8);
    backdrop.moonRings.material.opacity = 0.8 * (1 - daylight * 0.72);
    backdrop.stars.material.opacity = 0.78 * (1 - daylight * 0.88);
    cityLightMaterials.forEach((lightMaterial) => {
      lightMaterial.emissiveIntensity = lightMaterial.userData.cityBaseIntensity * (0.38 + nightGlow * 0.18 + restorationProgress * 0.88 + (weatherMode === "rain" ? 0.3 : 0));
    });
    restorationLines.forEach((line) => {
      line.visible = restorationProgress > 0;
      line.scale.x = restorationProgress;
      line.position.x = -WORLD_LENGTH / 2 + WORLD_LENGTH * restorationProgress / 2;
      line.material.opacity = restorationProgress > 0 ? 0.5 + restorationProgress * 0.3 : 0;
    });
    restorationLight.position.set(-1 + WORLD_LENGTH * restorationProgress, 1.1, 0);
    restorationLight.intensity = (1 - restorationProgress) * restorationProgress * 120;
    petalGeometry.setDrawRange(0, 27 + Math.floor(restorationProgress * 27));
    petals.material.size = 0.105 + restorationProgress * 0.035;
    for (let index = bursts.length - 1; index >= 0; index -= 1) {
      const particle = bursts[index];
      particle.userData.life -= elapsed;
      particle.position.addScaledVector(particle.userData.velocity, elapsed);
      particle.userData.velocity.y -= 1.8 * elapsed;
      particle.material.opacity = Math.max(0, particle.userData.life / 0.72);
      if (particle.userData.life <= 0) {
        scene.remove(particle);
        particle.geometry.dispose();
        particle.material.dispose();
        bursts.splice(index, 1);
      }
    }

    const celebrating = Boolean(state.celebration || celebrationMode);
    const orbitYaw = (state.cameraOrbit || 0) + (celebrating ? Math.PI : 0);
    if (challenge?.villainState === "INTRO") {
      cameraLookTarget.set(villain.position.x, 1.35, villain.position.z);
      const desiredCamera = new THREE.Vector3(villain.position.x + 4.5, 3.7, villain.position.z + 6.2);
      if (!cameraInitialized) {
        camera.position.copy(desiredCamera);
        cameraInitialized = true;
      } else {
        camera.position.lerp(desiredCamera, 1 - Math.exp(-elapsed * 2.3));
      }
      smoothCameraLookAt(cameraLookTarget, elapsed, 3.4);
    } else if (state.cameraView === "FPP") {
      const desiredCamera = new THREE.Vector3(heroX, heroElevation + 1.58, heroZ);
      if (!cameraInitialized) {
        camera.position.copy(desiredCamera);
        cameraInitialized = true;
      } else {
        camera.position.lerp(desiredCamera, 1 - Math.exp(-elapsed * 16));
      }
      cameraLookTarget.set(heroX - Math.sin(orbitYaw) * 8, desiredCamera.y + Math.tan(state.cameraPitch || 0) * 8, heroZ - Math.cos(orbitYaw) * 8);
      smoothCameraLookAt(cameraLookTarget, elapsed, 16);
    } else {
      const secondX = coOpPlayer ? (coOpPlayer.x + coOpPlayer.width / 2) * UNIT : heroX;
      const secondZ = coOpPlayer ? coOpPlayer.z || 0 : heroZ;
      const focusX = (heroX + secondX) / 2;
      const focusZ = (heroZ + secondZ) / 2;
      const separation = coOpPlayer ? Math.hypot(heroX - secondX, heroZ - secondZ) : 0;
      const focus = new THREE.Vector3(focusX, heroElevation + 1.12, focusZ);
      const desiredCamera = new THREE.Vector3(
        focusX + Math.sin(orbitYaw) * (6.2 + Math.min(7, separation * 0.45)),
        Math.max(1.85, focus.y + 3.05),
        focusZ + Math.cos(orbitYaw) * (6.2 + Math.min(7, separation * 0.45))
      );
      const cameraDirection = desiredCamera.clone().sub(focus);
      const cameraDistance = cameraDirection.length();
      cameraDirection.normalize();
      cameraRaycaster.set(focus, cameraDirection);
      cameraRaycaster.far = cameraDistance;
      const obstruction = cameraRaycaster.intersectObjects(cameraBlockers, true)[0];
      if (obstruction) desiredCamera.copy(focus).addScaledVector(cameraDirection, Math.max(2.4, obstruction.distance - 0.45));
      desiredCamera.y = Math.max(1.85, desiredCamera.y);
      if (!cameraInitialized) {
        camera.position.copy(desiredCamera);
        cameraInitialized = true;
      } else {
        camera.position.lerp(desiredCamera, 1 - Math.exp(-elapsed * 7));
      }
      cameraLookTarget.set(focus.x + 0.7 - Math.sin(orbitYaw) * 1.25, focus.y + 0.2 + Math.tan(state.cameraPitch || 0) * 7, focus.z - Math.cos(orbitYaw) * 1.25);
      smoothCameraLookAt(cameraLookTarget, elapsed, 8);
    }
    renderer.render(scene, camera);
    previewHero.rotation.y = Math.sin(time / 1800) * 0.18;
    if (time - lastPreviewRender > 32) {
      previewRenderer.render(previewScene, previewCamera);
      lastPreviewRender = time;
    }
  }

  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resizeObserver.observe(previewCanvas);

  return {
    resize,
    render,
    setCelebration(active) { celebrationMode = Boolean(active); },
    syncObjects,
    resolveMovement,
    getNearbyLocation,
    getNearbyEnergyPoint,
    getLocationById,
    spawnBurst,
    dispose() {
      resizeObserver.disconnect();
      renderer.dispose();
      previewRenderer.dispose();
    }
  };
}
