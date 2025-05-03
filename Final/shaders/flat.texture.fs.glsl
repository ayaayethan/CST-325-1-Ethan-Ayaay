// Ethan Ayaay
precision mediump float;

uniform sampler2D uTexture;

varying vec2 vTexcoords;

void main(void) {
    vec3 color = texture2D(uTexture, vTexcoords).rgb;
    gl_FragColor = vec4(color, 1.0);
}

