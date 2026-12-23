#version 300 es

layout(location = 0) in vec3 in_pos;
layout(location = 1) in vec3 in_normal;
layout(location = 2) in vec2 in_uv;

out vec2 frag_uv;
out vec3 frag_normal;

uniform mat4 projectionMatrix;
uniform mat4 cameraTransform;
uniform mat4 modelTransform;

void main() {
    frag_uv = in_uv;
    frag_normal = in_normal;
    mat4 MVM = inverse(cameraTransform) * modelTransform;
    gl_Position = projectionMatrix * MVM * vec4(in_pos, 1.0);
}
