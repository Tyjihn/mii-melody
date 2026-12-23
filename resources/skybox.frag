#version 300 es
precision highp float;

in vec3 uv;

out vec4 output_color;

uniform samplerCube mainTexture;

void main() {
  output_color = texture(mainTexture, uv);
  output_color.rgb = pow(output_color.rgb, vec3(1.0 / 2.2));  // Gamma correction
}
