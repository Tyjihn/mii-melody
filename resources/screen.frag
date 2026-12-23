#version 300 es
precision highp float;

in vec2 frag_uv;
in vec3 frag_normal;

out vec4 output_color;

uniform float time;
uniform float beatPulse;
uniform float intensity;
uniform float aspect;

float hash11(float n) { return fract(sin(n) * 43758.5453123); }
vec2 hash21(float n) {
    return fract(sin(vec2(n, n + 1.0)) * vec2(43758.55, 22578.15));
}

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

    vec2 uv = frag_uv;
    vec2 ar = vec2(aspect, 1.0);

    // Background
    vec3 skyTop = vec3(0.26, 0.52, 0.84);
    vec3 skyBot = vec3(0.62, 0.83, 0.96);
    vec3 col = mix(skyBot, skyTop, uv.y);

    // Tree
    vec2 base = vec2(0.42, 0.0);
    vec2 trunkTop = vec2(0.44, 0.42);
    float trunkW = mix(0.024, 0.011, clamp(uv.y / 0.45, 0.0, 1.0));
    float treeD = segDist(uv, base, trunkTop) - trunkW;

    vec2 b1 = trunkTop + vec2(-0.13, 0.10);
    vec2 b2 = trunkTop + vec2( 0.14, 0.12);
    vec2 b3 = trunkTop + vec2(-0.04, 0.18);
    vec2 b4 = trunkTop + vec2( 0.08, 0.06);
    treeD = min(treeD, segDist(uv, vec2(0.44, 0.30), b1) - 0.012);
    treeD = min(treeD, segDist(uv, vec2(0.44, 0.33), b2) - 0.012);
    treeD = min(treeD, segDist(uv, vec2(0.44, 0.36), b3) - 0.010);
    treeD = min(treeD, segDist(uv, vec2(0.44, 0.28), b4) - 0.011);
    float treeMask = smoothstep(0.004, 0.0, treeD);
    vec3 barkCol = vec3(0.36, 0.22, 0.14);

    // Leaves
    vec2 centers[10];
    centers[0] = b1; centers[1] = b2; centers[2] = b3; centers[3] = b4;
    centers[4] = trunkTop + vec2( 0.00, 0.16);
    centers[5] = trunkTop + vec2(-0.20, 0.14); // left fill, fuller crown
    centers[6] = trunkTop + vec2( 0.20, 0.16); // right fill
    centers[7] = trunkTop + vec2(-0.08, 0.26); // upper-left crown
    centers[8] = trunkTop + vec2( 0.10, 0.27); // upper-right crown
    centers[9] = trunkTop + vec2( 0.02, 0.33); // very top
    float canopy = 0.0;
    for (int i = 0; i < 10; i++) {
        vec2 c = centers[i];
        for (int j = 0; j < 12; j++) {
            float n = float(i * 12 + j);
            vec2 off = (hash21(n * 3.1) - 0.5) * vec2(0.21, 0.17);
            float rad = 0.042 + 0.03 * hash11(n * 1.7);
            float d = length((uv - (c + off)) * ar);
            canopy = max(canopy, smoothstep(rad, rad * 0.4, d));
        }
    }
    vec3 canopyCol = mix(vec3(1.0, 0.72, 0.82), vec3(1.0, 0.86, 0.92),
                         smoothstep(0.3, 0.65, uv.y));

    col = mix(col, barkCol, treeMask);
    col = mix(col, canopyCol, canopy);

    // Falling Petals
    float petalCount = 26.0 + floor(intensity * 14.0);
    float burst = 0.85 + 0.15 * beatPulse;
    float petals = 0.0;
    for (int i = 0; i < 48; i++) {
        if (float(i) >= petalCount) break;
        float fi = float(i);
        vec2 h = hash21(fi * 7.3);
        float speed = 0.04 + 0.05 * h.x;
        float x = h.x + 0.05 * sin(time * 1.3 + fi) * (0.5 + 0.5 * h.y);
        float y = fract(h.y - time * speed);
        vec2 d = (uv - vec2(x, y)) * ar;
        float ang = time * 1.5 + fi;
        float c = cos(ang), s = sin(ang);
        d = mat2(c, -s, s, c) * d;
        float pr = length(d / vec2(0.012, 0.020));
        petals = max(petals, smoothstep(1.0, 0.4, pr) * burst);
    }
    col = mix(col, vec3(1.0, 0.78, 0.86), petals);

    vec2 q = uv - 0.5;
    col *= 1.0 - 0.25 * dot(q, q);

    col = pow(col, vec3(1.0 / 2.2));
    output_color = vec4(col, 1.0);
}
