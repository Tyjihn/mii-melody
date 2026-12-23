import { vec3, quat } from "../cs380/gl-matrix.js";
import * as cs380 from "../cs380/cs380.js";

export class Drums {
  constructor(meshes, shader, lights) {
    const cyl = meshes.cylinder;

    this.root = new cs380.Transform();
    this.parts = [];

    const rotationFuncs = { x: quat.rotateX, y: quat.rotateY, z: quat.rotateZ };

    const add = (pos, scale, color, rotations = []) => {
      const o = new cs380.RenderObject(cyl, shader);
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

    const shell  = [0.55, 0.07, 0.07];
    const head   = [0.92, 0.92, 0.88];
    const chrome = [0.62, 0.64, 0.70];
    const gold   = [0.83, 0.69, 0.24];
    const seat   = [0.12, 0.12, 0.14];

    const HALF_PI = Math.PI / 2;

    // Seat
    add([0, 0, -0.7], [0.14, 0.03, 0.14], chrome);
    add([0, 0.04, -0.7], [0.03, 0.30, 0.03], chrome);
    add([0, 0.32, -0.7], [0.18, 0.06, 0.18], seat);

    // Kick drum
    add([0, 0.34, 0], [0.34, 0.50, 0.34], shell, [["x", HALF_PI]]);
    add([0, 0.34, 0.30], [0.335, 0.02, 0.335], head, [["x", HALF_PI]]);

    // Rack drums
    const tomTilt = -0.35;
    add([-0.30, 0.57, -0.04], [0.15, 0.16, 0.15], shell, [["x", tomTilt]]);
    add([-0.30, 0.72, -0.095], [0.145, 0.015, 0.145], head, [["x", tomTilt]]);
    add([0.22, 0.57, -0.04], [0.16, 0.16, 0.16], shell, [["x", tomTilt]]);
    add([0.22, 0.72, -0.095], [0.155, 0.015, 0.155], head, [["x", tomTilt]]);

    // Floor drums
    add([0.21, 0.16, -0.25], [0.19, 0.28, 0.19], shell);
    add([0.21, 0.44, -0.25], [0.18, 0.015, 0.18], head);
    for (const a of [0.6, 2.7, 4.7]) {
      const lx = 0.21 + 0.16 * Math.cos(a);
      const lz = -0.25 + 0.16 * Math.sin(a);
      add([lx, 0, lz], [0.015, 0.42, 0.015], chrome);
    }

    add([-0.21, 0.16, -0.25], [0.19, 0.28, 0.19], shell);
    add([-0.21, 0.44, -0.25], [0.18, 0.015, 0.18], head);
    for (const a of [0.6, 2.7, 4.7]) {
      const lx = -0.21 + 0.16 * Math.cos(a);
      const lz = -0.25 + 0.16 * Math.sin(a);
      add([lx, 0, lz], [0.015, 0.42, 0.015], chrome);
    }

    // Cymbals
    add([-0.55, 0, -0.45], [0.018, 0.7, 0.018], chrome);
    add([-0.55, 0.6, -0.45], [0.17, 0.02, 0.17], gold);
    add([-0.55, 0.65, -0.45], [0.17, 0.02, 0.17], gold);

    add([-0.67, 0, 0], [0.016, 0.86, 0.016], chrome);
    add([-0.67, 0.82, 0], [0.24, 0.015, 0.24], gold, [["x", -0.3]]);

    add([0.64, 0, -0.05], [0.016, 0.81, 0.016], chrome);
    add([0.64, 0.77, -0.05], [0.24, 0.015, 0.24], gold, [["x", -0.3]]);

    add([0.56, 0, -0.45], [0.016, 0.68, 0.016], chrome);
    add([0.56, 0.62, -0.45], [0.2, 0.015, 0.2], gold, [["z", 0.2]]);

    this._base = this.parts.map((o) => ({
      pos: vec3.clone(o.transform.localPosition),
      scale: vec3.clone(o.transform.localScale),
    }));
  }

  setPos(x, y, z) {
    vec3.set(this.root.localPosition, x, y, z);
  }

  setScale(s) {
    for (let i = 0; i < this.parts.length; i++) {
      vec3.scale(this.parts[i].transform.localPosition, this._base[i].pos, s);
      vec3.scale(this.parts[i].transform.localScale, this._base[i].scale, s);
    }
  }
}
