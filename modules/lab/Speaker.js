import { vec3, quat } from "../cs380/gl-matrix.js";
import * as cs380 from "../cs380/cs380.js";

export class Speaker {
  constructor(meshes, cabinetShader, screenShader, lights) {
    this.root = new cs380.Transform();
    this.parts = [];

    const rotationFuncs = { x: quat.rotateX, y: quat.rotateY, z: quat.rotateZ };

    const add = (mesh, shader, pos, scale, color, rotations = []) => {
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
      if (lights) o.uniforms.lights = lights;
      if (color) o.uniforms.mainColor = vec3.fromValues(...color);
      this.parts.push(o);
      return o;
    };

    add(meshes.cube, cabinetShader, [0, 1.1, 0], [1.4, 2.2, 1.2], [0.06, 0.06, 0.07]);
    add(meshes.cube, cabinetShader, [0, 1.35, 0.6], [1.15, 1.15, 0.05], [0.02, 0.02, 0.03]);

    this.driver = add(meshes.cube, screenShader, [0, 1.35, 0.63], [1.0, 1.0, 0.04], null);
    this.driver.uniforms.aspect = 1.0;

    add(meshes.cylinder, cabinetShader, [0, 0.5, 0.61], [0.285, 0.045, 0.285],
        [0.03, 0.03, 0.03], [["x", Math.PI / 2]]);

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
