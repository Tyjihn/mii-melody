#version 300 es
precision highp float;

in vec2 frag_uv;
in vec3 frag_normal;

out vec4 output_color;

uniform float time;
uniform float beatPulse;
uniform float intensity;
uniform float aspect;

const float PI = 3.14159265359;

// Distance from point p to the segment a-b.
float segDist(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h);
}

void main() {
    if (frag_normal.z < 0.5) {
        output_color = vec4(0.0, 0.0, 0.0, 1.0);
        return;
    }

    vec2 p = frag_uv - 0.5;
    p.x *= aspect;
    p *= 2.3;

    float rot = time * 0.2;
    float cs = cos(rot), sn = sin(rot);
    p = mat2(cs, -sn, sn, cs) * p;
    p /= 0.82 + 0.20 * beatPulse;

    float ang = atan(p.y, p.x);
    float rad = length(p);
    float sector = PI / 3.0;
    ang = mod(ang + sector * 0.5, sector) - sector * 0.5;
    ang = abs(ang);
    vec2 q = vec2(cos(ang), sin(ang)) * rad;

    int iters = 4 + int(intensity * 3.0);
    float d = 1e9;
    float scale = 1.0;
    for (int i = 0; i < 7; i++) {
        if (i >= iters) break;
        d = min(d, (segDist(q, vec2(0.0, 0.0), vec2(0.66, 0.0)) - 0.018) / scale);
        d = min(d, (segDist(q, vec2(0.40, 0.0), vec2(0.56, 0.16)) - 0.013) / scale);
        q.x -= 0.40;
        q = abs(q);
        q *= 1.95;
        scale *= 1.95;
    }

    vec3 col = mix(vec3(0.02, 0.04, 0.11), vec3(0.05, 0.09, 0.20), frag_uv.y);

    // Animation
    float glow = smoothstep(0.20, 0.0, d);
    float crystal = smoothstep(0.018, 0.0, d);
    col += glow * vec3(0.12, 0.32, 0.70) * (0.5 + 0.7 * beatPulse);
    vec3 iceCol = mix(vec3(0.55, 0.82, 1.0), vec3(1.0), 0.4 + 0.6 * beatPulse);
    col = mix(col, iceCol, crystal);

    col = pow(col, vec3(1.0 / 2.2));
    output_color = vec4(col, 1.0);
}
