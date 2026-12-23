import gl from "./gl.js";
import * as cs380 from "./cs380/cs380.js";

export class SpeakerShader extends cs380.BaseShader {
  static get source() {
    return [
      [gl.VERTEX_SHADER, "resources/screen.vert"],
      [gl.FRAGMENT_SHADER, "resources/speaker.frag"],
    ];
  }

  generateUniformLocations() {
    return {
      projectionMatrix: gl.getUniformLocation(this.program, "projectionMatrix"),
      cameraTransform: gl.getUniformLocation(this.program, "cameraTransform"),
      modelTransform: gl.getUniformLocation(this.program, "modelTransform"),

      // Animation (conductor)
      time: gl.getUniformLocation(this.program, "time"),
      beatPulse: gl.getUniformLocation(this.program, "beatPulse"),
      intensity: gl.getUniformLocation(this.program, "intensity"),
      aspect: gl.getUniformLocation(this.program, "aspect"),
    };
  }

  setUniforms(kv) {
    this.setUniformMat4(kv, "projectionMatrix");
    this.setUniformMat4(kv, "cameraTransform");
    this.setUniformMat4(kv, "modelTransform");

    this.setUniformFloat(kv, "time", 0.0);
    this.setUniformFloat(kv, "beatPulse", 0.0);
    this.setUniformFloat(kv, "intensity", 0.5);
    this.setUniformFloat(kv, "aspect", 1.0);
  }
}
