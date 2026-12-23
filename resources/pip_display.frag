#version 300 es
precision highp float;

in vec2 uv;
out vec4 output_color;

uniform sampler2D mainTexture;

void main() {
  output_color = texture(mainTexture, uv);
}
