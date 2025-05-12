// Ethan Ayaay
'use strict'

let gl;

const appInput = new Input();
const time = new Time();
const camera = new OrbitCamera(appInput);
const assetLoader = new AssetLoader();

// sun and moon
const sunScale = 0.1;
const moonScale = 0.01;

let sun = null;
let moon = null;

// planets
const planetScale = 0.03;
const jupiterScale = 0.07;

let currPlanet = 0; // Planet index

let planets = [
    { name: 'Mercury', planet: null, asset: 'mercuryImage', translation: 13, scale: planetScale, rotation: 1},
    { name: 'Venus', planet: null, asset: 'venusImage', translation: 23, scale: planetScale, rotation: 0.732},
    { name: 'Earth', planet: null, asset: 'earthImage', translation: 33, scale: planetScale, rotation: 0.622},
    { name: 'Mars', planet: null, asset: 'marsImage', translation: 43, scale: planetScale, rotation: 0.503},
    { name: 'Jupiter', planet: null, asset: 'jupiterImage', translation: 63, scale: jupiterScale, rotation: 0.273},
    { name: 'Saturn', planet: null, asset: 'saturnImage', translation: 73, scale: planetScale, rotation: 0.202},
    { name: 'Uranus', planet: null, asset: 'uranusImage', translation: 83, scale: planetScale, rotation: 0.142},
    { name: 'Neptune', planet: null, asset: 'neptuneImage', translation: 93, scale: planetScale, rotation: 0.113}
]

let orbitPaths = [];

let earthTilt = 3;

// planet accessories
let clouds = null;
let venusAt = null;
let saturnRing = null;
let atmosScale = planetScale + 0.0015;

// walls for skybox
const skyBoxScale = 500;
const skyBoxTranslate = 500;

let walls = [
    { // bottom
        wall: null,
        scale: new Matrix4().makeScale(skyBoxScale, skyBoxScale, skyBoxScale),
        translation: new Matrix4().makeTranslation(0, -skyBoxTranslate, 0),
        rotation: new Matrix4().makeRotationX(-90),
        texture: "starsBottom"
    },
    { // top
        wall: null,
        scale: new Matrix4().makeScale(skyBoxScale, skyBoxScale, skyBoxScale),
        translation: new Matrix4().makeTranslation(0, skyBoxTranslate, 0),
        rotation: new Matrix4().makeRotationX(90),
        texture: "starsTop"
    },
    { // left
        wall: null,
        scale: new Matrix4().makeScale(skyBoxScale, skyBoxScale, skyBoxScale),
        translation: new Matrix4().makeTranslation(-skyBoxTranslate, 0, 0),
        rotation: new Matrix4().makeRotationY(90),
        texture: "starsLeft"
    },
    { // right
        wall: null,
        scale: new Matrix4().makeScale(skyBoxScale, skyBoxScale, skyBoxScale),
        translation: new Matrix4().makeTranslation(skyBoxTranslate, 0, 0),
        rotation: new Matrix4().makeRotationY(-90),
        texture: "starsRight"
    },
    { // front
        wall: null,
        scale: new Matrix4().makeScale(skyBoxScale, skyBoxScale, skyBoxScale),
        translation: new Matrix4().makeTranslation(0, 0, skyBoxTranslate),
        rotation: new Matrix4().makeRotationY(-180),
        texture: "starsFront"
    },
    { // back
        wall: null,
        scale: new Matrix4().makeScale(skyBoxScale, skyBoxScale, skyBoxScale),
        translation: new Matrix4().makeTranslation(0, 0, -skyBoxTranslate),
        rotation: new Matrix4().makeRotationY(0),
        texture: "starsBack"
    }
]

const projectionMatrix = new Matrix4();
const lightPosition = new Vector4(0, 0, 0, 0);

// the shaders that will be used by each piece of geometry (they could each use their own shader but in this case it will be the same)
let pointLightShaderProgram;
let flatShaderProgram;
let flatTextureShaderProgram;
let orbitShaderProgram;

// auto start the app when the html page is ready
window.onload = window['initializeAndStartRendering'];

// HTML for dynamically assigning title
let planetElement;
let planetNode;

// List of assets to load
const assetList = [
    { name: 'pointLitTextVS', url: './shaders/pointlit.vs.glsl', type: 'text' },
    { name: 'pointLitTextFS', url: './shaders/pointlit.fs.glsl', type: 'text' },
    { name: 'flatColorTextVS', url: './shaders/flat.color.vs.glsl', type: 'text'},
    { name: 'flatColorTextFS', url: './shaders/flat.color.fs.glsl', type: 'text'},
    { name: 'flatTextureTextVS', url: './shaders/flat.texture.vs.glsl', type: 'text'},
    { name: 'flatTextureTextFS', url: './shaders/flat.texture.fs.glsl', type: 'text'},
    { name: 'orbitVS', url: './shaders/orbit.vs.glsl', type: 'text'},
    { name: 'orbitFS', url: './shaders/orbit.fs.glsl', type: 'text'},
    { name: 'sphereJSON', url: './data/sphere.json', type: 'json' },
    { name: 'sunImage', url: './data/sun.jpg', type: 'image'},
    { name: 'mercuryImage', url: './data/mercury.jpg', type: 'image'},
    { name: 'venusImage', url: './data/venus.jpg', type: 'image'},
    { name: 'earthImage', url: './data/earth.jpg', type: 'image'},
    { name: 'earthNightImage', url: './data/earthnight.jpg', type: 'image'},
    { name: 'marsImage', url: './data/mars.jpg', type: 'image'},
    { name: 'jupiterImage', url: './data/jupiter.jpg', type: 'image'},
    { name: 'saturnImage', url: './data/saturn.jpg', type: 'image'},
    { name: 'uranusImage', url: './data/uranus.jpg', type: 'image'},
    { name: 'neptuneImage', url: './data/neptune.jpg', type: 'image'},
    { name: 'moonImage', url: './data/moon.jpg', type: 'image'},
    { name: 'starsBack', url: './data/starsback.png', type: 'image'},
    { name: 'starsFront', url: './data/starsfront.png', type: 'image'},
    { name: 'starsLeft', url: './data/starsleft.png', type: 'image'},
    { name: 'starsRight', url: './data/starsright.png', type: 'image'},
    { name: 'starsTop', url: './data/starstop.png', type: 'image'},
    { name: 'starsBottom', url: './data/starsbottom.png', type: 'image'},
    { name: 'cloudsImage', url: './data/clouds.jpg', type: 'image'},
    { name: 'venusAtImage', url: './data/venusatmos.jpg', type: 'image'},
    { name: 'saturnRingImage', url: './data/saturnringcolor.jpg', type: 'image'}
];

let yaw = 0;
let pitch = 0;

// -------------------------------------------------------------------------
async function initializeAndStartRendering() {
    gl = getWebGLContext("webgl-canvas");
    gl.enable(gl.DEPTH_TEST);

    // Set planet name
    planetElement = document.querySelector("#planet");
    planetNode = document.createTextNode("Solar System");
    planetElement.appendChild(planetNode);

    await assetLoader.loadAssets(assetList);

    createShaders();
    createScene();

    updateAndRender();
}

// function to resize our webGL canvas dynamically
function resizeCanvas(canvas) {
    const displayWidth = canvas.clientWidth;
    const displayHeight = canvas.clientHeight;

    const needResize = canvas.width !== displayWidth || canvas.height !== displayHeight;

    if (needResize) {
        canvas.width = displayWidth;
        canvas.height = displayHeight;
    }

    return needResize;
}

// -------------------------------------------------------------------------
function createShaders() {
    // Phong Shader
    const pointLitTextVS = assetLoader.assets.pointLitTextVS;
    const pointLitTextFS = assetLoader.assets.pointLitTextFS;

    pointLightShaderProgram = createCompiledAndLinkedShaderProgram(gl, pointLitTextVS, pointLitTextFS);

    pointLightShaderProgram.attributes = {
        vertexPositionAttribute: gl.getAttribLocation(pointLightShaderProgram, "aVertexPosition"),
        vertexNormalsAttribute: gl.getAttribLocation(pointLightShaderProgram, "aNormal"),
        vertexTexcoordsAttribute: gl.getAttribLocation(pointLightShaderProgram, "aTexcoords")
    };

    pointLightShaderProgram.uniforms = {
        worldMatrixUniform: gl.getUniformLocation(pointLightShaderProgram, "uWorldMatrix"),
        viewMatrixUniform: gl.getUniformLocation(pointLightShaderProgram, "uViewMatrix"),
        projectionMatrixUniform: gl.getUniformLocation(pointLightShaderProgram, "uProjectionMatrix"),
        lightPositionUniform: gl.getUniformLocation(pointLightShaderProgram, "uLightPosition"),
        cameraPositionUniform: gl.getUniformLocation(pointLightShaderProgram, "uCameraPosition"),
        textureUniform: gl.getUniformLocation(pointLightShaderProgram, "uTexture"),
        textureUniform2: gl.getUniformLocation(pointLightShaderProgram, "uTexture2"),
        hasTexture2: gl.getUniformLocation(pointLightShaderProgram, "uHasTexture2"),
        alphaUniform: gl.getUniformLocation(pointLightShaderProgram, "uAlpha")
    };

    // Flat Color Shader
    const flatTextVS = assetLoader.assets.flatColorTextVS;
    const flatTextFS = assetLoader.assets.flatColorTextFS;

    flatShaderProgram = createCompiledAndLinkedShaderProgram(gl, flatTextVS, flatTextFS);

    flatShaderProgram.attributes = {
        vertexPositionAttribute: gl.getAttribLocation(flatShaderProgram, "aVertexPosition")
    }

    flatShaderProgram.uniforms = {
        worldMatrixUniform: gl.getUniformLocation(flatShaderProgram, "uWorldMatrix"),
        viewMatrixUniform: gl.getUniformLocation(flatShaderProgram, "uViewMatrix"),
        projectionMatrixUniform: gl.getUniformLocation(flatShaderProgram, "uProjectionMatrix"),
    }

    // Flat Texture Shader
    const flatTextureVS = assetLoader.assets.flatTextureTextVS;
    const flatTextureFS = assetLoader.assets.flatTextureTextFS;

    flatTextureShaderProgram = createCompiledAndLinkedShaderProgram(gl, flatTextureVS, flatTextureFS);

    flatTextureShaderProgram.attributes = {
        vertexPositionAttribute: gl.getAttribLocation(flatTextureShaderProgram, "aVertexPosition"),
        vertexTexcoordsAttribute: gl.getAttribLocation(flatTextureShaderProgram, "aTexcoords")
    }

    flatTextureShaderProgram.uniforms = {
        worldMatrixUniform: gl.getUniformLocation(flatTextureShaderProgram, "uWorldMatrix"),
        viewMatrixUniform: gl.getUniformLocation(flatTextureShaderProgram, "uViewMatrix"),
        projectionMatrixUniform: gl.getUniformLocation(flatTextureShaderProgram, "uProjectionMatrix"),
        textureUniform: gl.getUniformLocation(flatTextureShaderProgram, "uTexture"),
        alphaUniform: gl.getUniformLocation(flatTextureShaderProgram, "uAlpha")
    }

    // Orbit Shader
    const orbitVS = assetLoader.assets.orbitVS;
    const orbitFS = assetLoader.assets.orbitFS;

    orbitShaderProgram = createCompiledAndLinkedShaderProgram(gl, orbitVS, orbitFS);

    orbitShaderProgram.attributes = {
        vertexPositionAttribute: gl.getAttribLocation(orbitShaderProgram, "aPosition"),
    }

    orbitShaderProgram.uniforms = {
        viewMatrixUniform: gl.getUniformLocation(orbitShaderProgram, "uViewMatrix"),
        projectionMatrixUniform: gl.getUniformLocation(orbitShaderProgram, "uProjectionMatrix")
    }
}

function createSkyBox() {
    for (let w of walls) {
        w.wall = new WebGLGeometryQuad(gl, flatTextureShaderProgram);
        w.wall.create(assetLoader.assets[w.texture]);

        w.wall.worldMatrix.makeIdentity();
        w.wall.worldMatrix.multiply(w.translation).multiply(w.rotation).multiply(w.scale);
    }
}

function createPlanets() {
    let scale;
    let translation

    for (let p of planets) {
        p.planet = new WebGLGeometryJSON(gl, pointLightShaderProgram);

        if (p.name === 'Earth') { // If planet is earth, pass in night texture
            p.planet.create(assetLoader.assets.sphereJSON, assetLoader.assets["earthImage"], assetLoader.assets["earthNightImage"]);
        } else {
            p.planet.create(assetLoader.assets.sphereJSON, assetLoader.assets[p.asset]);
        }

        scale = new Matrix4().makeScale(p.scale, p.scale, p.scale);
        translation = new Matrix4().makeTranslation(p.translation, 0, 0);

        p.planet.worldMatrix.makeIdentity();
        p.planet.worldMatrix.multiply(translation).multiply(scale);

        if (p.name === 'Earth') { // tilt earth on its axis
            p.planet.worldMatrix.multiply(new Matrix4().makeRotationX(earthTilt));
        }

        // create orbit path
        let orbit = new WebGLOrbitJSON(gl);
        orbit.create(p.translation, 100);
        orbitPaths.push(orbit);
    }
}

// -------------------------------------------------------------------------
function createScene() {
    createSkyBox();
    createPlanets();

    // create sun
    sun = new WebGLGeometryJSON(gl, flatTextureShaderProgram);
    sun.create(assetLoader.assets.sphereJSON, assetLoader.assets.sunImage);

    let scale = new Matrix4().makeScale(sunScale, sunScale, sunScale);
    let translation = new Matrix4().makeTranslation(0, 0, 0);

    sun.worldMatrix.makeIdentity();
    sun.worldMatrix.multiply(translation).multiply(scale);

    // create moon
    moon = new WebGLGeometryJSON(gl, pointLightShaderProgram);
    moon.create(assetLoader.assets.sphereJSON, assetLoader.assets.moonImage);

    scale = new Matrix4().makeScale(moonScale, moonScale, moonScale);
    translation = new Matrix4().makeTranslation(2, 0, 0);

    moon.worldMatrix.makeIdentity();
    moon.worldMatrix.multiply(translation).multiply(scale);

    // create earth clouds
    clouds = new WebGLGeometryJSON(gl, pointLightShaderProgram);
    clouds.create(assetLoader.assets.sphereJSON, assetLoader.assets.cloudsImage);

    scale = new Matrix4().makeScale(atmosScale, atmosScale, atmosScale);
    clouds.worldMatrix.multiply(planets[2].planet.worldMatrix);

    clouds.alpha = 0.5;

    // create venus atmosphere
    venusAt = new WebGLGeometryJSON(gl, pointLightShaderProgram);
    venusAt.create(assetLoader.assets.sphereJSON, assetLoader.assets.venusAtImage);

    scale = new Matrix4().makeScale(atmosScale, atmosScale, atmosScale);
    venusAt.worldMatrix.multiply(planets[1].planet.worldMatrix);

    venusAt.alpha = 0.8;

    // create saturn ring
    saturnRing = new WebGLRingJSON(gl);
    saturnRing.create(6, 10, 256, assetLoader.assets.saturnRingImage);

    scale = new Matrix4().makeScale(planetScale, planetScale, planetScale);
    let rotation = new Matrix4().makeRotationX(90);
    saturnRing.worldMatrix.makeIdentity();
    saturnRing.worldMatrix.multiply(planets[5].planet.worldMatrix).multiply(scale).multiply(rotation);

    saturnRing.alpha = 0.5;
}

function rotateSun() {
    let yawRotation = new Matrix4().makeRotationY(yaw * 0.85);
    let scale = new Matrix4().makeScale(sunScale, sunScale, sunScale);
    let translation = new Matrix4().makeTranslation(0, 0, 0);

    sun.worldMatrix.makeIdentity();
    sun.worldMatrix.multiply(yawRotation).multiply(translation).multiply(scale);
}

function rotateAndOrbitPlanets() {
    let orbitRotation;
    let axisRotation;
    let scale;
    let translation;

    for (let p of planets) {
        orbitRotation = new Matrix4().makeRotationY(yaw * p.rotation);
        axisRotation = new Matrix4().makeRotationY(yaw);
        scale = new Matrix4().makeScale(p.scale, p.scale, p.scale);
        translation = new Matrix4().makeTranslation(p.translation, 0, 0);

        p.planet.worldMatrix.makeIdentity();
        p.planet.worldMatrix.multiply(orbitRotation)
                            .multiply(translation)
                            .multiply(axisRotation)
                            .multiply(scale);

        if (p.name === 'Earth') { // rotate moon and clouds
            // pitch earth off axis
            p.planet.worldMatrix.multiply(new Matrix4().makeRotationX(earthTilt));

            let moonTranslation = new Matrix4().makeTranslation(3.5, 0, 0);
            let moonOrbit = new Matrix4().makeRotationY(yaw);
            let moonRotation = new Matrix4().makeRotationY(yaw * 0.4);
            scale = new Matrix4().makeScale(moonScale, moonScale, moonScale);

            moon.worldMatrix.makeIdentity();
            moon.worldMatrix.multiply(orbitRotation)
                            .multiply(translation)
                            .multiply(moonOrbit)
                            .multiply(moonTranslation)
                            .multiply(moonRotation)
                            .multiply(scale);

            scale = new Matrix4().makeScale(atmosScale, atmosScale, atmosScale);

            clouds.worldMatrix.makeIdentity();
            clouds.worldMatrix.multiply(orbitRotation)
                              .multiply(translation)
                              .multiply(axisRotation)
                              .multiply(scale);
        }

        if (p.name === 'Venus') { // rotate venus atmopshere
            scale = new Matrix4().makeScale(atmosScale, atmosScale, atmosScale);

            venusAt.worldMatrix.makeIdentity();
            venusAt.worldMatrix.multiply(orbitRotation)
                              .multiply(translation)
                              .multiply(axisRotation)
                              .multiply(scale);
        }

        if (p.name === 'Saturn') { // rotate ring
            scale = new Matrix4().makeScale(10, 10, 10);
            axisRotation = new Matrix4().makeRotationX(10);
            saturnRing.worldMatrix.makeIdentity();
            saturnRing.worldMatrix.multiply(p.planet.worldMatrix).multiply(scale).multiply(axisRotation);
        }
    }
}

function updateCamera() {
    if (currPlanet === 0) { // Point camera at entire solar system
        camera.cameraTarget = new Vector4(0, 0, 0, 1);
        camera.maxDistance = 100;
        planetNode.nodeValue = "Solar System";
    } else {
        const p = planets[currPlanet - 1];
        const worldPosition = p.planet.worldMatrix.multiplyVector(new Vector4(0, 0, 0, 1));
        camera.cameraTarget = worldPosition;
        camera.maxDistance = 25;
        planetNode.nodeValue = p.name;
    }

    camera.update();
}

// -------------------------------------------------------------------------
function updateAndRender() {
    requestAnimationFrame(updateAndRender);
    yaw += 0.3;

    resizeCanvas(gl.canvas);
    const aspectRatio = gl.canvas.width / gl.canvas.height;

    rotateSun();
    rotateAndOrbitPlanets();

    if (appInput.isKeyPressed('a')) {
        currPlanet = (currPlanet - 1 + 9) % 9;
    }
    if (appInput.isKeyPressed('d')) {
        currPlanet = (currPlanet + 1) % 9;
    }

    time.update();
    updateCamera();

    // specify what portion of the canvas we want to draw to (all of it, full width and height)
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);

    // this is a new frame so let's clear out whatever happened last frame
    gl.clearColor(0.707, 0.707, 1, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    projectionMatrix.makePerspective(45, aspectRatio, 0.1, 1000);

    // Render skybox
    for (let w of walls) {
        w.wall.render(camera, projectionMatrix, flatTextureShaderProgram);
    }

    // render sun
    sun.render(camera, projectionMatrix, flatTextureShaderProgram);

    // Render moon and planets
    moon.render(camera, projectionMatrix, pointLightShaderProgram);

    for (let p of planets) {
        p.planet.render(camera, projectionMatrix, pointLightShaderProgram);
    }

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    clouds.render(camera, projectionMatrix, pointLightShaderProgram);
    venusAt.render(camera, projectionMatrix, pointLightShaderProgram);
    saturnRing.render(camera, projectionMatrix, flatTextureShaderProgram);

    // render orbit paths
    for (let o of orbitPaths) {
        o.render(camera, projectionMatrix, orbitShaderProgram);
    }

    gl.disable(gl.BLEND);

    appInput.update();
}