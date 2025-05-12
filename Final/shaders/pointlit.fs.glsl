// Ethan Ayaay

precision mediump float;

uniform vec3 uLightPosition;
uniform vec3 uCameraPosition;
uniform sampler2D uTexture;
uniform sampler2D uTexture2;
uniform float uAlpha;

uniform int uHasTexture2;

varying vec2 vTexcoords;
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;

void main(void) {
    vec3 lightDirection = uLightPosition - vWorldPosition;
    vec3 normalizedLight = normalize(lightDirection);
    vec3 normalizedWorldNormal = normalize(vWorldNormal);

    float lambert = max(0.0, dot(normalizedLight, normalizedWorldNormal));

    if (uHasTexture2 == 1) { // if texture 2 exists, night map
        vec4 dayTex = texture2D(uTexture, vTexcoords);
        vec4 nightTex = texture2D(uTexture2, vTexcoords);

        float blend = smoothstep(0.0, 1.5, lambert); // smoothstep to blend textures

        gl_FragColor = mix(nightTex, dayTex, blend); // mix together
    } else {
        vec3 tex = texture2D(uTexture, vTexcoords).rgb;

        vec3 ambient = tex * 0.1;
        vec3 diffuseColor = vec3(1.0, 1.0, 1.0) * tex * lambert;

        gl_FragColor = vec4(diffuseColor, uAlpha);
    }
}

