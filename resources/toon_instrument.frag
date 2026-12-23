#version 300 es
precision highp float;

#define DIRECTIONAL 0
#define POINT 1
#define SPOTLIGHT 2
#define AMBIENT 3

in vec4 frag_pos;
in vec4 frag_normal;
in vec2 frag_uv;

out vec4 output_color;

uniform mat4 cameraTransform;

uniform vec3 mainColor;
uniform sampler2D mainTexture;
uniform bool useTexture;

struct Light {
    int type;
    bool enabled;
    vec3 pos;
    vec3 dir;
    vec3 illuminance;
    float angle;
    float angleSmoothness;
};

uniform int numLights;
uniform Light lights[10];

vec3 rgb2gray(vec3 rgb){
    float gray = dot(rgb, vec3(0.299, 0.587, 0.114));
    return vec3(gray, gray, gray);
}

vec3 rgb2blackwhite(vec3 rgb) {
    float gray = dot(rgb, vec3(0.299, 0.587, 0.114));
    gray = gray > 0.5? 1.0: 0.0;
    return vec3(gray, gray, gray);
}

vec3 rgb2hsv(vec3 c) {
    float h, s, v;
    v = max(max(c.r, c.g), c.b);
    s = 0.0;
    if (v == 0.0)
        return vec3(0.0, 0.0, 0.0);

    s = (v - min(min(c.r, c.g), c.b)) / v;
    if (v == c.r)
        h = (60.0 * (c.g-c.b)) / (v - min(c.g, c.b));
    else if (v == c.g)
        h = 120.0 + (60.0 * (c.b-c.r)) / (v - min(c.r, c.b));
    else
        h = 240.0 + (60.0 * (c.r-c.g)) / (v - min(c.r, c.g));
    if (h < 0.0)
        h = h + 360.0;
    return vec3(h, s, v);
}

vec3 hsv2rgb(vec3 hsv) {
    float h = hsv.x, s = hsv.y, v = hsv.z;
    float c = v * s;
    float x = c * float(1 - abs((int(h)/60) % 2 - 1));
    float m = v - c;
    vec3 temp;
    if (h < 60.0)
        temp = vec3(c, x, 0.0);
    else if (h < 120.0)
        temp = vec3(x, c, 0.0);
    else if (h < 180.0)
        temp = vec3(0.0, c, x);
    else if (h < 240.0)
        temp = vec3(0.0, x, c);
    else if (h < 300.0)
        temp = vec3(x, 0.0, c);
    else
        temp = vec3(c, 0.0, x);
    return temp + m;
}

vec4 rgb2cmyk(vec3 rgb){
    float k = 1.0 - max(rgb.r, max(rgb.g, rgb.b));
    float c = (1.0-rgb.r-k) / (1.0 - k);
    float m = (1.0-rgb.g-k) / (1.0 - k);
    float y = (1.0-rgb.b-k) / (1.0 - k);
    return vec4(c,m,y,k);
}

vec3 cmyk2rgb(vec4 cmyk){
    float c = cmyk.x, m = cmyk.y, y = cmyk.z, k = cmyk.w;
    float r, g, b;
    r = (1.0 - c) * (1.0 - k);
    g = (1.0 - m) * (1.0 - k);
    b = (1.0 - y) * (1.0 - k);
    return vec3(r, g, b);
}

float random(vec3 seed) {
    seed = seed + vec3(123.456, 789.123, 456.789);
    return fract(sin(dot(seed, vec3(12.9898, 78.233, 45.5432))) * 43758.5453);
}

void main() {
    mat4 W2C = inverse(cameraTransform);
    vec3 intensity = vec3(0.0, 0.0, 0.0);
    vec3 baseColor = useTexture ? texture(mainTexture, frag_uv).rgb : mainColor;

    vec3 N = normalize(frag_normal.xyz);

    for (int i=0; i<numLights; i++){
        if (!lights[i].enabled) continue;

        vec3 lightIlluminance = lights[i].illuminance;
        vec3 lightPos = (W2C * vec4(lights[i].pos, 1)).xyz;
        vec3 L = vec3(0);
        if (lights[i].type == DIRECTIONAL) {
            L = normalize((W2C * vec4(-lights[i].dir, 0)).xyz);
        }
        else if (lights[i].type == POINT) {
            L = lightPos - frag_pos.xyz;
            lightIlluminance /= pow(length(L), 2.0);
            L = normalize(L);
        }
        else if (lights[i].type == SPOTLIGHT) {
            vec3 lightCenterDir = normalize((W2C * vec4(-lights[i].dir, 0)).xyz);
            L = lightPos - frag_pos.xyz;
            lightIlluminance /= pow(length(L), 2.0);
            L = normalize(L);
            float angle = acos(dot(L, lightCenterDir));
            float edge1 = -lights[i].angle * lights[i].angleSmoothness;
            float edge2 = lights[i].angle * lights[i].angleSmoothness;
            lightIlluminance *= smoothstep(edge1, edge2, lights[i].angle - angle);

        }
        else if (lights[i].type == AMBIENT) { // Ambient light
            vec3 ambient = lightIlluminance;
            intensity += ambient * baseColor;
            continue;
        }
        // Diffuse
        float NdotL = dot(N, L);
        vec3 diffuse = max(0.0f, NdotL) * lightIlluminance * 0.9;
            intensity += diffuse * baseColor;

        vec3 specular = vec3(0.0, 0.0, 0.0);
        if (NdotL > 0.0) {
            vec3 V = normalize(-frag_pos.xyz);
            vec3 H = normalize(L + V);
            specular = pow(max(dot(N, H), 0.0), 24.0) * lightIlluminance;
        }
        intensity += specular * baseColor;
    }
    vec2 screenSpace = gl_FragCoord.xy;

    // Toon Shading (original hard 3-band cel — used for the instruments)
    float brightness = dot(intensity, vec3(0.333));

    float toonVal;
    if (brightness > 0.99)
        toonVal = 1.0;
    else if (brightness > 0.2)
        toonVal = 0.5;
    else
        toonVal = 0.25;

    vec3 toonColor = baseColor * toonVal;

    vec3 V = normalize(-frag_pos.xyz);
    float rim = smoothstep(0.25, 0.6, 1.0 - dot(N, V));
    toonColor += vec3(0.08) * rim;

    toonColor = clamp(toonColor, 0.0, 1.0);
    output_color = vec4(toonColor, 1.0);
    output_color.rgb = pow(output_color.rgb, vec3(1.0 / 2.2));  // Gamma correction
}
