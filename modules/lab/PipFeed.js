import gl from "../gl.js";
import { vec3, mat4, glMatrix } from "../cs380/gl-matrix.js";
import * as cs380 from "../cs380/cs380.js";

export class Framebuffer {
  constructor() {
    this.initialized = false;
  }

  finalize() {
    if (!this.initialized) return;
    gl.deleteTexture(this.colorTexture);
    gl.deleteRenderbuffer(this.dbo);
    gl.deleteFramebuffer(this.fbo);
    this.initialized = false;
  }

  initialize(width, height) {
    if (this.initialized) this.finalize();

    this.fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);

    this.colorTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.colorTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGB,
      width,
      height,
      0,
      gl.RGB,
      gl.UNSIGNED_BYTE,
      null
    );
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      this.colorTexture,
      0
    );

    this.dbo = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.dbo);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, width, height);
    gl.framebufferRenderbuffer(
      gl.FRAMEBUFFER,
      gl.DEPTH_ATTACHMENT,
      gl.RENDERBUFFER,
      this.dbo
    );

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindRenderbuffer(gl.RENDERBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
    this.initialized = true;
  }
}

export class PipFeed {
  constructor(width = 512, height = 384) {
    this.width = width;
    this.height = height;

    this.framebuffer = new Framebuffer();
    this.framebuffer.initialize(width, height);

    this.camera = new cs380.Camera();
    mat4.perspective(
      this.camera.projectionMatrix,
      glMatrix.toRadian(35),
      width / height,
      0.01,
      100
    );

    this.dist = 4.0;
    this.rise = 0.2;
    this.aimHeight = 1.0;

    this.upHint = vec3.fromValues(0, 1, 0);
    this.target = vec3.create();
    this.camPos = vec3.create();
    this.forward = vec3.create();
  }

  get colorTexture() {
    return this.framebuffer.colorTexture;
  }

  aimAt(character) {
    const r = character.root.localPosition;
    vec3.set(this.target, r[0], r[1] + this.aimHeight, r[2]);
    vec3.set(this.camPos, r[0], r[1] + this.aimHeight + this.rise, r[2] + this.dist);
    vec3.copy(this.camera.transform.localPosition, this.camPos);
    // look forward
    vec3.subtract(this.forward, this.target, this.camPos);
    this.camera.transform.lookAt(this.forward, this.upHint);
  }

  finalize() {
    this.framebuffer.finalize();
  }
}
