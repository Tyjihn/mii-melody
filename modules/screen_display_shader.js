import gl from "./gl.js";
import * as cs380 from "./cs380/cs380.js";

export class ScreenDisplayShader extends cs380.BaseShader {
  static get source() {
    return [
      [gl.VERTEX_SHADER, "resources/pip_display.vert"],
      [gl.FRAGMENT_SHADER, "resources/pip_display.frag"],
    ];
  }

  generateUniformLocations() {
    return {
      projectionMatrix: gl.getUniformLocation(this.program, "projectionMatrix"),
      cameraTransform: gl.getUniformLocation(this.program, "cameraTransform"),
      modelTransform: gl.getUniformLocation(this.program, "modelTransform"),

      mainTexture: gl.getUniformLocation(this.program, "mainTexture"),
    };
  }

  setUniforms(kv) {
    this.setUniformMat4(kv, "projectionMatrix");
    this.setUniformMat4(kv, "cameraTransform");
    this.setUniformMat4(kv, "modelTransform");

    this.setUniformTexture(kv, "mainTexture", 0);
  }
}
