// Ethan Ayaay

precision mediump float;

uniform vec3 uLightPosition;
uniform vec3 uCameraPosition;
uniform sampler2D uTexture;
uniform float uAlpha;

varying vec2 vTexcoords;
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;

void main(void) {
    vec3 lightDirection = uLightPosition - vWorldPosition;
    vec3 normalizedLight = normalize(lightDirection);
    vec3 normalizedWorldNormal = normalize(vWorldNormal);

    float lambert = max(0.0, dot(normalizedLight, normalizedWorldNormal));
    vec3 albedo = texture2D(uTexture, vTexcoords).rgb;

    vec3 ambient = albedo * 0.1;

    vec3 diffuseColor = vec3(1.0, 1.0, 1.0) * albedo * lambert;

    gl_FragColor = vec4(diffuseColor, uAlpha);
}

