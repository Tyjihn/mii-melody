#version 300 es

layout(location = 0) in vec4 in_pos;
layout(location = 2) in vec2 in_uv;

out vec2 uv;

uniform mat4 projectionMatrix;
uniform mat4 cameraTransform;
uniform mat4 modelTransform;

void main() {
  uv = in_uv;
  mat4 MVM = inverse(cameraTransform) * modelTransform;
  gl_Position = projectionMatrix * MVM * in_pos;
}
