import { vec3 } from "../cs380/gl-matrix.js";
import * as cs380 from "../cs380/cs380.js";

export class Keyboard {
  constructor(meshes, shader, lights) {
    const cubeMesh = meshes.cube;

    this.root = new cs380.Transform();
    this.parts = [];

    const addPart = (pos, scale, color) => {
      const o = new cs380.RenderObject(cubeMesh, shader);
      o.transform.setParent(this.root);
      vec3.set(o.transform.localPosition, ...pos);
      vec3.set(o.transform.localScale, ...scale);
      o.uniforms.lights = lights;
      o.uniforms.mainColor = vec3.fromValues(...color);
      this.parts.push(o);
      return o;
    };

    const KB_NWHITE = 35;
    const whiteW = 0.082;
    const KB_W = whiteW * KB_NWHITE;
    const whiteH = 0.06, whiteD = 0.42, whiteGap = whiteW * 0.12;
    const blackW = whiteW * 0.55;
    const blackH = 0.05;
    const leftEdge = -KB_W / 2;
    const caseBottomLocal = -0.20;

    const colCase  = [0.08, 0.08, 0.10];
    const colWhite = [0.95, 0.95, 0.95];
    const colBlack = [0.04, 0.04, 0.04];

    // Case
    addPart([0, -0.13, 0], [KB_W + 0.12, 0.14, whiteD + 0.12], colCase);
    // White keys
    for (let i = 0; i < KB_NWHITE; i++) {
      const x = leftEdge + (i + 0.5) * whiteW;
      addPart([x, -whiteH / 2, 0], [whiteW - whiteGap, whiteH, whiteD], colWhite);
    }
    // Black keys
    const blackAfter = new Set([0, 1, 3, 4, 5]);
    for (let i = 0; i < KB_NWHITE - 1; i++) {
      if (!blackAfter.has(i % 7)) continue;
      const x = leftEdge + (i + 1) * whiteW;
      addPart([x, blackH / 2, 0.06], [blackW, blackH, 0.26], colBlack);
    }
    // Back control panel
    addPart([0, 0.0, whiteD / 2 + 0.02], [KB_W + 0.12, 0.10, 0.05], colCase);
    addPart([-0.5, 0.04, whiteD / 2 + 0.045], [0.18, 0.045, 0.02], [0.1, 0.7, 0.8]);
    //Legs
    const legH = 0.5;
    for (const lx of [-(KB_W / 2 - 0.15), KB_W / 2 - 0.15]) {
      addPart([lx, caseBottomLocal - legH / 2, 0], [0.07, legH, 0.07], colCase);
    }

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
