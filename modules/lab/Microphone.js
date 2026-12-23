import { vec3, quat } from "../cs380/gl-matrix.js";
import * as cs380 from "../cs380/cs380.js";

export class Microphone {
  constructor(meshes, shader, lights) {
    const cyl = meshes.cylinder;
    const ball = meshes.sphere;

    this.root = new cs380.Transform();
    this.parts = [];

    const rotationFuncs = { x: quat.rotateX, y: quat.rotateY, z: quat.rotateZ };

    const add = (mesh, pos, scale, color, rotations = []) => {
      const o = new cs380.RenderObject(mesh, shader);
      o.transform.setParent(this.root);
      vec3.set(o.transform.localPosition, ...pos);
      vec3.set(o.transform.localScale, ...scale);
      quat.identity(o.transform.localRotation);
      for (const [axis, delta] of rotations) {
        const q = quat.create();
        rotationFuncs[axis](q, q, delta);
        quat.multiply(o.transform.localRotation, q, o.transform.localRotation);
      }
      o.uniforms.lights = lights;
      o.uniforms.mainColor = vec3.fromValues(...color);
      this.parts.push(o);
      return o;
    };

    const chrome = [0.62, 0.64, 0.70];
    const dark   = [0.10, 0.10, 0.12];
    const mesh  = [0.05, 0.05, 0.06];

    // Tripod
    add(cyl, [0, 0, 0], [0.05, 0.035, 0.05], dark);
    const legTilt = 1.30;
    for (let i = 0; i < 3; i++) {
      const yaw = (i * 2 * Math.PI) / 3;
      add(cyl, [0, 0.02, 0], [0.012, 0.34, 0.012], chrome, [
        ["x", legTilt],
        ["y", yaw],
      ]);
    }

    // Base pole
    const poleBaseY = 0.035;
    const poleH = 1.26;
    const poleTopY = poleBaseY + poleH; // 1.295
    add(cyl, [0, poleBaseY, 0], [0.018, poleH, 0.018], chrome);
    add(cyl, [0, 1.16, 0], [0.03, 0.07, 0.03], dark);

    // Mic Arm
    const tilt = 0.95; // boom lean toward the singer (+z front)
    const dir = vec3.fromValues(0, Math.cos(tilt), Math.sin(tilt));
    const p0 = vec3.fromValues(0, poleTopY, 0);
    add(cyl, [0, poleTopY, 0], [0.028, 0.05, 0.028], dark);

    const boomLen = 0.30;
    add(cyl, [...p0], [0.014, boomLen, 0.014], chrome, [["x", tilt]]);
    const p1 = vec3.scaleAndAdd(vec3.create(), p0, dir, boomLen);

    // Capsule
    const capLen = 0.12;
    add(cyl, [...p1], [0.026, capLen, 0.026], dark, [["x", tilt]]);
    const p2 = vec3.scaleAndAdd(vec3.create(), p1, dir, capLen);
    add(ball, [...p2], [0.05, 0.05, 0.05], mesh);

    this.tipPosition = vec3.clone(p2);

    this._base = this.parts.map((o) => ({
      pos: vec3.clone(o.transform.localPosition),
      scale: vec3.clone(o.transform.localScale),
    }));
  }

  setPos(x, y, z) {
    vec3.set(this.root.localPosition, x, y, z);
  }

  setYaw(rad) {
    quat.identity(this.root.localRotation);
    quat.rotateY(this.root.localRotation, this.root.localRotation, rad);
  }

  setScale(s) {
    for (let i = 0; i < this.parts.length; i++) {
      vec3.scale(this.parts[i].transform.localPosition, this._base[i].pos, s);
      vec3.scale(this.parts[i].transform.localScale, this._base[i].scale, s);
    }
  }
}
