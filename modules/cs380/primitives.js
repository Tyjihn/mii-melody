import { vec2, vec3 } from "./gl-matrix.js";
export function generatePlane(xlen = 1, ylen = 1) {
  const data = {
    vertices: [],
    vertexNormals: [],
    textures: [],
    indices: [],
  };

  //      ^ y
  // 2---------1
  // |    |    |
  // |----+----|-> x
  // |    |    |
  // 3---------0
  // ( facing -z direction)

  xlen *= 0.5;
  ylen *= 0.5;

  data.vertices.push(
    +xlen,
    -ylen,
    0,
    -xlen,
    -ylen,
    0,
    -xlen,
    +ylen,
    0,
    +xlen,
    +ylen,
    0
  );

  data.textures.push(
    // from bottom-left, CCW
    0,
    0,
    1,
    0,
    1,
    1,
    0,
    1
  );

  data.vertexNormals.push(0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1);

  data.indices.push(0, 1, 2, 0, 2, 3);

  return data;
}

export function generateCube(xlen = 1, ylen = 1, zlen = 1) {
  const data = {
    vertices: [],
    vertexNormals: [],
    textures: [],
    indices: [],
  };

  xlen *= 0.5;
  ylen *= 0.5;
  zlen *= 0.5;

  /*
   **      3-----4
   **     /|    /|
   **    2-----5 |
   **    | 0---|-7
   **    |/    |/
   **    1-----6
   **/
  const points = [
    vec3.fromValues(-xlen, -ylen, -zlen),
    vec3.fromValues(-xlen, -ylen, +zlen),
    vec3.fromValues(-xlen, +ylen, +zlen),
    vec3.fromValues(-xlen, +ylen, -zlen),
    vec3.fromValues(+xlen, +ylen, -zlen),
    vec3.fromValues(+xlen, +ylen, +zlen),
    vec3.fromValues(+xlen, -ylen, +zlen),
    vec3.fromValues(+xlen, -ylen, -zlen),
  ];

  const uv = [
    // from bottom-left, CCW
    vec2.fromValues(0, 0),
    vec2.fromValues(1, 0),
    vec2.fromValues(1, 1),
    vec2.fromValues(0, 1),
  ];

  const normals = {
    posX: vec3.fromValues(+1, 0, 0),
    negX: vec3.fromValues(-1, 0, 0),
    posY: vec3.fromValues(0, +1, 0),
    negY: vec3.fromValues(0, -1, 0),
    posZ: vec3.fromValues(0, 0, +1),
    negZ: vec3.fromValues(0, 0, -1),
  };

  let index = 0;
  const addTri = (n, ...idx) => {
    for (const [pi, ui] of idx) {
      data.vertices.push(...points[pi]);
      data.vertexNormals.push(...n);
      data.textures.push(...uv[ui]);
      data.indices.push(index++);
    }
  };

  const addQuad = (f0, f1, f2, f3, n) => {
    addTri(n, [f0, 0], [f1, 1], [f2, 2]);
    addTri(n, [f0, 0], [f2, 2], [f3, 3]);
  };

  addQuad(1, 6, 5, 2, normals.posZ);
  addQuad(3, 2, 5, 4, normals.posY);
  addQuad(5, 6, 7, 4, normals.posX);
  addQuad(3, 4, 7, 0, normals.negZ);
  addQuad(7, 6, 1, 0, normals.negY);
  addQuad(3, 0, 1, 2, normals.negX);

  return data;
}

export function generateSphere(longitudes = 16, latitudes = 8) {
  const data = {
    vertices: [],
    vertexNormals: [],
    textures: [],
    indices: [],
  };

  // TODO: Implement sphere generation

   const addTri = (p0, p1, p2) => {
    data.vertices.push(...p0, ...p1, ...p2);
    data.vertexNormals.push(...p0, ...p1, ...p2);
  };

  const addQuad = (p0, p1, p2, p3) => {
    addTri(p0, p1, p2);
    addTri(p0, p2, p3);
  };

  const angle2xyz = (theta, phi) => [
    Math.cos(theta) * Math.sin(phi),
    Math.cos(phi),
    -Math.sin(theta) * Math.sin(phi),
  ];

  // top pole
  for (let i = 0; i < longitudes; ++i) {
    const p0 = [0, 1, 0];
    const p1 = angle2xyz(
      (i / longitudes) * 2 * Math.PI,
      (1 / latitudes) * Math.PI
    );
    const p2 = angle2xyz(
      ((i + 1) / longitudes) * 2 * Math.PI,
      (1 / latitudes) * Math.PI
    );

    addTri(p0, p1, p2);
  }

  // bottom pole
  for (let i = 0; i < longitudes; ++i) {
    const p0 = [0, -1, 0];
    const p1 = angle2xyz(
      ((i + 1) / longitudes) * 2 * Math.PI,
      ((latitudes - 1) / latitudes) * Math.PI
    );
    const p2 = angle2xyz(
      (i / longitudes) * 2 * Math.PI,
      ((latitudes - 1) / latitudes) * Math.PI
    );

    addTri(p0, p1, p2);
  }

  // the other faces
  for (let i = 0; i < longitudes; ++i) {
    for (let j = 1; j < latitudes - 1; ++j) {
      const p0 = angle2xyz(
        (i / longitudes) * 2 * Math.PI,
        (j / latitudes) * Math.PI
      );
      const p1 = angle2xyz(
        (i / longitudes) * 2 * Math.PI,
        ((j + 1) / latitudes) * Math.PI
      );
      const p2 = angle2xyz(
        ((i + 1) / longitudes) * 2 * Math.PI,
        ((j + 1) / latitudes) * Math.PI
      );
      const p3 = angle2xyz(
        ((i + 1) / longitudes) * 2 * Math.PI,
        (j / latitudes) * Math.PI
      );

      addQuad(p0, p1, p2, p3);
    }
  }

  return data;

}

export function generateQuarterSphere(longitudes = 16, latitudes = 8) {
  const data = {
    vertices: [],
    vertexNormals: [],
    textures: [],
    indices: [],
  };

  // Curved surface
  const addTri = (p0, p1, p2) => {
    data.vertices.push(...p0, ...p1, ...p2);
    data.vertexNormals.push(...p0, ...p1, ...p2);
  };

  const addQuad = (p0, p1, p2, p3) => {
    addTri(p0, p1, p2);
    addTri(p0, p2, p3);
  };

  // Flat Face
  const addFlatTri = (p0, p1, p2, n) => {
    data.vertices.push(...p0, ...p1, ...p2);
    data.vertexNormals.push(...n, ...n, ...n);
  };

  const angle2xyz = (theta, phi) => [
    Math.cos(theta) * Math.sin(phi),
    Math.cos(phi),
    -Math.sin(theta) * Math.sin(phi),
  ];

  const maxPhi = Math.PI / 2;
  const maxTheta = Math.PI;
  const center = [0, 0, 0];

  // Curved surface
  for (let i = 0; i < longitudes; ++i) {
    const p0 = [0, 1, 0];
    const p1 = angle2xyz(
      (i / longitudes) * maxTheta,
      (1 / latitudes) * maxPhi
    );
    const p2 = angle2xyz(
      ((i + 1) / longitudes) * maxTheta,
      (1 / latitudes) * maxPhi
    );

    addTri(p0, p1, p2);
  }

  for (let i = 0; i < longitudes; ++i) {
    for (let j = 1; j < latitudes; ++j) {
      const p0 = angle2xyz(
        (i / longitudes) * maxTheta,
        (j / latitudes) * maxPhi
      );
      const p1 = angle2xyz(
        (i / longitudes) * maxTheta,
        ((j + 1) / latitudes) * maxPhi
      );
      const p2 = angle2xyz(
        ((i + 1) / longitudes) * maxTheta,
        ((j + 1) / latitudes) * maxPhi
      );
      const p3 = angle2xyz(
        ((i + 1) / longitudes) * maxTheta,
        (j / latitudes) * maxPhi
      );

      addQuad(p0, p1, p2, p3);
    }
  }

  // Bottom
  const nDown = [0, -1, 0];
  for (let i = 0; i < longitudes; ++i) {
    const a = angle2xyz((i / longitudes) * maxTheta, maxPhi);
    const b = angle2xyz(((i + 1) / longitudes) * maxTheta, maxPhi);
    addFlatTri(center, b, a, nDown);
  }

  // Vertical Cut
  const nFwd = [0, 0, 1];
  for (let j = 0; j < latitudes; ++j) {
    const a0 = angle2xyz(0, (j / latitudes) * maxPhi);
    const b0 = angle2xyz(0, ((j + 1) / latitudes) * maxPhi);
    addFlatTri(center, b0, a0, nFwd);

    const aP = angle2xyz(maxTheta, (j / latitudes) * maxPhi);
    const bP = angle2xyz(maxTheta, ((j + 1) / latitudes) * maxPhi);
    addFlatTri(center, aP, bP, nFwd);
  }

  return data;
}

export function generateCone(sides = 16, radius = 1, height = 1) {
  const data = {
    vertices: [],
    vertexNormals: [],
    textures: [],
    indices: [],
  };

  // TODO: Implement cone generation

  const p = vec3.create();
  const u = vec2.create();

  const addTri = (...idx) => {
    data.indices.push(...idx);
  };

  const addPoly = (...idx) => {
    const [start, ...rest] = idx;
    for (let i = 1; i < rest.length; i++) addTri(start, rest[i - 1], rest[i]);
  };

  // Create bottom
  let idx = 0;
  const bottom = [];
  for (let s = 0; s < sides; s++) {
    const angle = (2 * Math.PI * s) / sides;
    vec3.set(p, radius * Math.cos(angle), 0, radius * Math.sin(angle));
    data.vertices.push(...p);

    vec2.set(u, 0.5 + 0.25 * Math.cos(angle), 0.25 + 0.25 * Math.sin(angle));
    data.textures.push(...u);

    vec3.set(p, 0, -1, 0);
    data.vertexNormals.push(...p);

    bottom.push(idx++);
  }
  addPoly(...bottom);

  // Create sides
  const addSidePoint = (s, isTop) => {
    const angle = (2 * Math.PI * s) / sides;
    vec3.set(
      p,
      isTop ? 0 : radius * Math.cos(angle),
      isTop ? height : 0,
      isTop ? 0 : radius * Math.sin(angle)
    );
    data.vertices.push(...p);

    vec2.set(u, 1 - s / sides, isTop ? 1 : 0.5);
    data.textures.push(...u);

    vec3.set(p, Math.cos(angle), height / radius, Math.sin(angle));
    vec3.normalize(p, p);
    data.vertexNormals.push(...p);

    return idx++;
  };

  for (let s = 0; s < sides; s++) {
    const i0 = addSidePoint(s, false);
    const i1 = addSidePoint(s + 0.5, true);
    const i2 = addSidePoint(s + 1, false);
    addTri(i0, i1, i2);
  }


  return data;
}

export function generateCylinder(sides = 16, radius = 1, height = 1) {
  const data = {
    vertices: [],
    vertexNormals: [],
    textures: [],
    indices: [],
  };

  // TODO: Implement cylinder generation

  const p = vec3.create();
  const u = vec2.create();

  const addTri = (...idx) => {
    data.indices.push(...idx);
  };

  const addPoly = (...idx) => {
    const [start, ...rest] = idx;
    for (let i = 1; i < rest.length; i++) addTri(start, rest[i - 1], rest[i]);
  };

  let idx = 0;

  // Create bottom
  const bottom = [];
  for (let s = 0; s < sides; s++) {
    const angle = (2 * Math.PI * s) / sides;
    vec3.set(p, radius * Math.cos(angle), 0, radius * Math.sin(angle));
    data.vertices.push(...p);

    vec2.set(u, 0.25 + 0.25 * Math.cos(angle), 0.25 + 0.25 * Math.sin(angle));
    data.textures.push(...u);

    vec3.set(p, 0, -1, 0);
    data.vertexNormals.push(...p);

    bottom.push(idx++);
  }
  addPoly(...bottom);

  // Create top
  const top = [];
  for (let s = 0; s < sides; s++) {
    const angle = (-2 * Math.PI * s) / sides;
    vec3.set(p, radius * Math.cos(angle), height, radius * Math.sin(angle));
    data.vertices.push(...p);

    vec2.set(u, 0.75 + 0.25 * Math.cos(angle), 0.25 - 0.25 * Math.sin(angle));
    data.textures.push(...u);

    vec3.set(p, 0, 1, 0);
    data.vertexNormals.push(...p);

    top.push(idx++);
  }
  addPoly(...top);

  // Create sides
  const addSidePoint = (s, isTop) => {
    const angle = (2 * Math.PI * s) / sides;
    vec3.set(
      p,
      radius * Math.cos(angle),
      isTop ? height : 0,
      radius * Math.sin(angle)
    );
    data.vertices.push(...p);

    vec2.set(u, 1 - s / sides, isTop ? 1 : 0.5);
    data.textures.push(...u);

    vec3.set(p, Math.cos(angle), 0, Math.sin(angle));
    vec3.normalize(p, p);
    data.vertexNormals.push(...p);

    return idx++;
  };

  for (let s = 0; s < sides; s++) {
    const i0 = addSidePoint(s, false);
    const i1 = addSidePoint(s, true);
    const i2 = addSidePoint(s + 1, true);
    const i3 = addSidePoint(s + 1, false);
    addPoly(i0, i1, i2, i3);
  }


  return data;
}

export function generateCircleFrustum(sides = 16, botRadius = 1, topRadius = 0.5, height = 1) {
  const data = {
    vertices: [],
    vertexNormals: [],
    textures: [],
    indices: [],
  };

  const p = vec3.create();
  const u = vec2.create();

  const addTri = (...idx) => {
    data.indices.push(...idx);
  };

  const addPoly = (...idx) => {
    const [start, ...rest] = idx;
    for (let i = 1; i < rest.length; i++) addTri(start, rest[i - 1], rest[i]);
  };

  let idx = 0;
  
  // Create bottom
  const bottom = [];
  for (let s = 0; s < sides; s++) {
    const angle = (2 * Math.PI * s) / sides;
    vec3.set(p, botRadius * Math.cos(angle), 0, botRadius * Math.sin(angle));
    data.vertices.push(...p);

    vec2.set(u, 0.25 + 0.25 * Math.cos(angle), 0.25 + 0.25 * Math.sin(angle));
    data.textures.push(...u);

    vec3.set(p, 0, -1, 0);
    data.vertexNormals.push(...p);

    bottom.push(idx++);
  }
  addPoly(...bottom);

  // Create Top
  const top = [];
  for (let s = 0; s < sides; s++) {
    const angle = (-2 * Math.PI * s) / sides;
    vec3.set(p, topRadius * Math.cos(angle), height, topRadius * Math.sin(angle));
    data.vertices.push(...p);

    vec2.set(u, 0.75 + 0.25 * Math.cos(angle), 0.25 - 0.25 * Math.sin(angle));
    data.textures.push(...u);

    vec3.set(p, 0, 1, 0);
    data.vertexNormals.push(...p);

    top.push(idx++);
  }
  addPoly(...top);

  // Create Sides
  const slope = (botRadius - topRadius) / height;

  const addSidePoint = (s, isTop) => {
    const angle = (2 * Math.PI * s) / sides;
    const radius = isTop ? topRadius : botRadius;
    vec3.set(
      p,
      radius * Math.cos(angle),
      isTop ? height : 0,
      radius * Math.sin(angle)
    );
    data.vertices.push(...p);

    vec2.set(u, 1 - s / sides, isTop ? 1 : 0);
    data.textures.push(...u);

    vec3.set(p, Math.cos(angle), slope, Math.sin(angle));
    vec3.normalize(p, p);
    data.vertexNormals.push(...p);

    return idx++;
  };
  
  for (let s = 0; s < sides; s++) {
    const i0 = addSidePoint(s, false);
    const i1 = addSidePoint(s, true);
    const i2 = addSidePoint(s + 1, true);
    const i3 = addSidePoint(s + 1, false);
    addPoly(i0, i1, i2, i3);
  }

  return data;
}

export function generateRectFrustum(topWidth = 2, topDepth = 2, botWidth = 1, botDepth = 1, height = 1) {
  const data = {
    vertices: [],
    vertexNormals: [],
    textures: [],
    indices: [],
  };

  const p = vec3.create();
  const u = vec2.create();

  const addTri = (...idx) => {
    data.indices.push(...idx);
  };

  const addPoly = (...idx) => {
    const [start, ...rest] = idx;
    for (let i = 1; i < rest.length; i++) {
      addTri(start, rest[i - 1], rest[i]);
    }
  };

  let idx = 0;

  const bottomCorners = [
    [-botWidth / 2, 0, -botDepth / 2],
    [ botWidth / 2, 0, -botDepth / 2],
    [ botWidth / 2, 0,  botDepth / 2],
    [-botWidth / 2, 0,  botDepth / 2],
  ];

  const topCorners = [
    [-topWidth / 2, height, -topDepth / 2],
    [ topWidth / 2, height, -topDepth / 2],
    [ topWidth / 2, height,  topDepth / 2],
    [-topWidth / 2, height,  topDepth / 2],
  ];

  // Create Bottom
  const bottom = [];
  for (let i = 0; i < 4; i++) {
    vec3.set(p, ...bottomCorners[i]);
    data.vertices.push(...p);

    vec2.set(u, i % 2, i < 2 ? 0 : 1);
    data.textures.push(...u);

    vec3.set(p, 0, -1, 0);
    data.vertexNormals.push(...p);

    bottom.push(idx++);
  }

  addPoly(...bottom);

  // Create top
  const top = [];
  for (let i = 0; i < 4; i++) {
    vec3.set(p, ...topCorners[i]);
    data.vertices.push(...p);

    vec2.set(u, i % 2, i < 2 ? 0 : 1);
    data.textures.push(...u);

    vec3.set(p, 0, 1, 0);
    data.vertexNormals.push(...p);

    top.push(idx++);
  }

  addPoly(...top);

  // Create Sides
  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4;
    const corners = [
      bottomCorners[i],
      topCorners[i],
      topCorners[next],
      bottomCorners[next],
    ];

    const sideIdx = [];

    const a = vec3.fromValues(...corners[0]);
    const b = vec3.fromValues(...corners[1]);
    const c = vec3.fromValues(...corners[2]);

    const ab = vec3.create();
    const ac = vec3.create();
    const normal = vec3.create();

    vec3.subtract(ab, b, a);
    vec3.subtract(ac, c, a);
    vec3.cross(normal, ab, ac);
    vec3.normalize(normal, normal);

    for (let j = 0; j < 4; j++) {
      vec3.set(p, ...corners[j]);
      data.vertices.push(...p);

      vec2.set(
        u,
        j === 0 || j === 3 ? 0 : 1,
        j < 2 ? 0 : 1
      );
      data.textures.push(...u);
      data.vertexNormals.push(...normal);
      sideIdx.push(idx++);
    }
    addPoly(...sideIdx);
  }

  return data;
}

export function generateHairBase(longitudes = 32, latitudes = 12) {
  const data = { vertices: [], vertexNormals: [], textures: [], indices: [] };

  // Sphere surface: position == outward normal on a unit sphere
  const addTri = (p0, p1, p2) => {
    data.vertices.push(...p0, ...p1, ...p2);
    data.vertexNormals.push(...p0, ...p1, ...p2);
  };

  const addQuad = (p0, p1, p2, p3) => {
    addTri(p0, p1, p2);
    addTri(p0, p2, p3);
  };

  // Flat caps: explicit constant normal per face
  const addTriFlat = (p0, p1, p2, n) => {
    data.vertices.push(...p0, ...p1, ...p2);
    data.vertexNormals.push(...n, ...n, ...n);
  };

  const addQuadFlat = (p0, p1, p2, p3, n) => {
    addTriFlat(p0, p1, p2, n);
    addTriFlat(p0, p2, p3, n);
  };

  // 180° Y-rotation: theta offset by π
  // Results: i=0 seam → z=0 plane (-x side); i=halfLong seam → z=0 plane (+x side)
  //          equatorial arc for i=0..halfLong passes through +z
  const angle2xyz = (theta, phi) => {
    const t = theta + Math.PI;
    return [
      Math.cos(t) * Math.sin(phi),
      Math.cos(phi),
      -Math.sin(t) * Math.sin(phi),
    ];
  };

  // ── Tunable cut parameters ────────────────────────────────────────────────────
  // Front hairline raised from the 50% equator up to ~40% of the way down from the
  // crown; back wall narrowed from a full 50%-of-circle wrap to ~40%, centered on
  // the rear. Both round to the nearest grid line.
  const frontLat   = Math.round(0.40 * latitudes);    // rim latitude index (~40% down)
  const backHalf   = Math.round(0.1875 * longitudes); // half-width of back wall (wider → closer to ears)
  const backLat    = Math.round(0.85 * latitudes);    // horizontal hem; stops short of the pole (= latitudes)
  const rearCenter = Math.round(0.75 * longitudes);   // rear (−z) longitude index
  const backStart  = rearCenter - backHalf;           // back wall left edge
  const backEnd    = rearCenter + backHalf;           // back wall right edge

  // Middle tier — fills the converging zone between the front cutoff and the equator
  // out to a 50% back-half wrap, so the longitude widths step 360% → 50% → 25%.
  const midLat   = Math.round(0.60 * latitudes);      // ~60% down; middle tier lower edge
  const midHalf  = Math.round(0.25 * longitudes);     // middle tier half-width (50% wrap)
  const midStart = rearCenter - midHalf;              // middle tier left edge
  const midEnd   = rearCenter + midHalf;              // middle tier right edge

  const phiF   = (frontLat / latitudes) * Math.PI;    // rim co-latitude
  const yF     = Math.cos(phiF);                       // rim height
  const phiMid = (midLat   / latitudes) * Math.PI;    // middle tier lower co-latitude (~60%)

  // ── Side-seam inward curl ─────────────────────────────────────────────────────
  // The open front terminates in two vertical side seams (z=0 plane, ±x) at
  // theta = 0/2π and theta = π. Pull those edge vertices radially inward toward
  // the head axis, strongest at phiMid and fading to 0 at the rim (phiF) so the
  // curl blends into the full-radius upper dome. seamTaper is a pure function of
  // (theta, phi), so every shared vertex (surface + closing cap) tapers
  // identically and the mesh stays watertight.
  const seamPull      = 0.18;                            // ~18% inward (gentle curl)
  const seamHalfWidth = (3 / longitudes) * 2 * Math.PI;  // curl spans ~3 longitudes
  const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const seamTaper = (theta, phi) => {
    const d0  = Math.min(theta, 2 * Math.PI - theta);    // distance to seam at 0/2π
    const dPi = Math.abs(theta - Math.PI);               // distance to seam at π
    const wTheta = smooth(1 - Math.min(d0, dPi) / seamHalfWidth); // 1 at seam → 0 away
    const wPhi   = smooth((phi - phiF) / (phiMid - phiF));        // 0 at rim → 1 at phiMid
    return 1 - seamPull * wTheta * wPhi;
  };
  const sxyz = (theta, phi) => {
    const f = seamTaper(theta, phi);
    const v = angle2xyz(theta, phi);
    return [v[0] * f, v[1], v[2] * f];
  };

  // ── Sphere surface ────────────────────────────────────────────────────────────

  // Top pole fan — full 360°
  for (let i = 0; i < longitudes; i++) {
    const p0 = [0, 1, 0];
    const p1 = sxyz((i       / longitudes) * 2 * Math.PI, (1 / latitudes) * Math.PI);
    const p2 = sxyz(((i + 1) / longitudes) * 2 * Math.PI, (1 / latitudes) * Math.PI);
    addTri(p0, p1, p2);
  }

  // Upper rings — full 360°, down to the raised front rim latitude
  for (let i = 0; i < longitudes; i++) {
    for (let j = 1; j < frontLat; j++) {
      const p0 = sxyz((i       / longitudes) * 2 * Math.PI, (j       / latitudes) * Math.PI);
      const p1 = sxyz((i       / longitudes) * 2 * Math.PI, ((j + 1) / latitudes) * Math.PI);
      const p2 = sxyz(((i + 1) / longitudes) * 2 * Math.PI, ((j + 1) / latitudes) * Math.PI);
      const p3 = sxyz(((i + 1) / longitudes) * 2 * Math.PI, (j       / latitudes) * Math.PI);
      addQuad(p0, p1, p2, p3);
    }
  }

  // Middle tier rings — 50% back-half wrap, filling the front cutoff down to the equator
  for (let i = midStart; i < midEnd; i++) {
    for (let j = frontLat; j < midLat; j++) {
      const p0 = sxyz((i       / longitudes) * 2 * Math.PI, (j       / latitudes) * Math.PI);
      const p1 = sxyz((i       / longitudes) * 2 * Math.PI, ((j + 1) / latitudes) * Math.PI);
      const p2 = sxyz(((i + 1) / longitudes) * 2 * Math.PI, ((j + 1) / latitudes) * Math.PI);
      const p3 = sxyz(((i + 1) / longitudes) * 2 * Math.PI, (j       / latitudes) * Math.PI);
      addQuad(p0, p1, p2, p3);
    }
  }

  // Back wall rings — narrowed back arc only, from the equator down to the
  // horizontal cut (backLat). No bottom pole fan: it ends in a flat hem that the
  // closing cap seals.
  for (let i = backStart; i < backEnd; i++) {
    for (let j = midLat; j < backLat; j++) {
      const p0 = sxyz((i       / longitudes) * 2 * Math.PI, (j       / latitudes) * Math.PI);
      const p1 = sxyz((i       / longitudes) * 2 * Math.PI, ((j + 1) / latitudes) * Math.PI);
      const p2 = sxyz(((i + 1) / longitudes) * 2 * Math.PI, ((j + 1) / latitudes) * Math.PI);
      const p3 = sxyz(((i + 1) / longitudes) * 2 * Math.PI, (j       / latitudes) * Math.PI);
      addQuad(p0, p1, p2, p3);
    }
  }

  // ── Closing cap ───────────────────────────────────────────────────────────────
  //
  // The open boundary is now a single STEPPED loop: the front-half rim at phiF, a
  // step down each middle-tier side edge to phiMid, the two phiMid shelves out to the
  // back-wall edges, then down/across/up to the horizontal hem at backLat. Non-planar,
  // so we seal it with one triangle fan from an interior apex C on the axis at rim
  // height. Each face's winding/normal is oriented toward the opening (front + down)
  // so back-face culling keeps the cap visible when looking into the hood.
  {
    const C = [0, yF, 0];
    const openDir = [0, -1, 1]; // direction one looks into the opening

    const sub   = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
    const dot  = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

    // Ordered boundary loop, sharing exact surface vertices (no T-junctions)
    const loop = [];
    // front-half rim at phiF (open front, not backed by the middle tier): midStart → 0
    for (let k = midStart; k >= 0; k--) {
      loop.push(sxyz((k / longitudes) * 2 * Math.PI, phiF));
    }
    // step down the −x middle-tier seam (one push per latitude ring)
    for (let j = frontLat + 1; j <= midLat; j++) {
      loop.push(sxyz(0, (j / latitudes) * Math.PI));
    }
    // −x shelf at phiMid, from the seam in to the back-wall edge
    for (let k = midEnd - 1; k >= backEnd; k--) {
      loop.push(sxyz((k / longitudes) * 2 * Math.PI, phiMid));
    }
    // down the −x back-wall edge to the horizontal cut
    for (let j = midLat + 1; j <= backLat; j++) {
      loop.push(sxyz((backEnd / longitudes) * 2 * Math.PI, (j / latitudes) * Math.PI));
    }
    // horizontal bottom hem at backLat: backEnd → backStart (interior points only)
    for (let k = backEnd - 1; k > backStart; k--) {
      loop.push(sxyz((k / longitudes) * 2 * Math.PI, (backLat / latitudes) * Math.PI));
    }
    // up the +x back-wall edge from the cut
    for (let j = backLat; j > midLat; j--) {
      loop.push(sxyz((backStart / longitudes) * 2 * Math.PI, (j / latitudes) * Math.PI));
    }
    // +x shelf at phiMid, from the back-wall edge out to the seam (incl. both corners)
    for (let k = backStart; k >= midStart; k--) {
      loop.push(sxyz((k / longitudes) * 2 * Math.PI, phiMid));
    }
    // step up the +x middle-tier seam (one push per latitude ring); wrap closes to loop[0]
    for (let j = midLat - 1; j > frontLat; j--) {
      loop.push(sxyz((midStart / longitudes) * 2 * Math.PI, (j / latitudes) * Math.PI));
    }

    for (let m = 0; m < loop.length; m++) {
      let a = loop[m];
      let b = loop[(m + 1) % loop.length];
      let n = cross(sub(a, C), sub(b, C));
      if (dot(n, openDir) < 0) { const t = a; a = b; b = t; n = cross(sub(a, C), sub(b, C)); }
      addTriFlat(C, a, b, norm(n));
    }
  }

  return data;
}