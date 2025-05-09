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

let mercury = null;
let venus = null;
let earth = null;
let mars = null;
let jupiter = null;
let saturn = null;
let uranus = null;
let neptune = null;

// walls for skybox
const skyBoxScale = 180;
const skyBoxTranslate = 180;

let topWall = null;
let bottomWall = null;
let leftWall = null;
let rightWall = null;
let frontWall = null;
let backWall = null;

const projectionMatrix = new Matrix4();
const lightPosition = new Vector4(0, 0, 0, 0);

// the shaders that will be used by each piece of geometry (they could each use their own shader but in this case it will be the same)
let pointLightShaderProgram;
let flatShaderProgram;
let flatTextureShaderProgram;

// auto start the app when the html page is ready
window.onload = window['initializeAndStartRendering'];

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
    { name: 'sphereJSON', url: './data/sphere.json', type: 'json' },
    { name: 'starsImage', url: './data/stars.jpg', type: 'image'},
    { name: 'sunImage', url: './data/sun.jpg', type: 'image'},
    { name: 'mercuryImage', url: './data/mercury.jpg', type: 'image'},
    { name: 'venusImage', url: './data/venus.jpg', type: 'image'},
    { name: 'earthImage', url: './data/earth.jpg', type: 'image'},
    { name: 'marsImage', url: './data/mars.jpg', type: 'image'},
    { name: 'jupiterImage', url: './data/jupiter.jpg', type: 'image'},
    { name: 'saturnImage', url: './data/saturn.jpg', type: 'image'},
    { name: 'uranusImage', url: './data/uranus.jpg', type: 'image'},
    { name: 'neptuneImage', url: './data/neptune.jpg', type: 'image'},
    { name: 'moonImage', url: './data/moon.jpg', type: 'image'}
];

let yaw = 0;
let pitch = 0;

// -------------------------------------------------------------------------
async function initializeAndStartRendering() {
    gl = getWebGLContext("webgl-canvas");
    gl.enable(gl.DEPTH_TEST);

    planetElement = document.querySelector("#planet");
    planetNode = document.createTextNode("");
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

    //Flat Texture Shader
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
    }


}

function createSkyBox() {
    // bottom wall
    bottomWall = new WebGLGeometryQuad(gl, flatTextureShaderProgram);
    bottomWall.create(assetLoader.assets.starsImage);

    let scale = new Matrix4().makeScale(skyBoxScale, skyBoxScale, skyBoxScale);
    let rotation = new Matrix4().makeRotationX(-90);
    let translation = new Matrix4().makeTranslation(0, -skyBoxTranslate, 0);

    bottomWall.worldMatrix.makeIdentity();
    bottomWall.worldMatrix.multiply(translation).multiply(rotation).multiply(scale);

    // top wall
    topWall = new WebGLGeometryQuad(gl, flatTextureShaderProgram);
    topWall.create(assetLoader.assets.starsImage);

    scale = new Matrix4().makeScale(skyBoxScale, skyBoxScale, skyBoxScale);
    rotation = new Matrix4().makeRotationX(90);
    translation = new Matrix4().makeTranslation(0, skyBoxTranslate, 0);

    topWall.worldMatrix.makeIdentity();
    topWall.worldMatrix.multiply(translation).multiply(rotation).multiply(scale);

    // left wall
    leftWall = new WebGLGeometryQuad(gl, flatTextureShaderProgram);
    leftWall.create(assetLoader.assets.starsImage);

    scale = new Matrix4().makeScale(skyBoxScale, skyBoxScale, skyBoxScale);
    rotation = new Matrix4().makeRotationY(90);
    translation = new Matrix4().makeTranslation(-skyBoxTranslate, 0, 0);

    leftWall.worldMatrix.makeIdentity();
    leftWall.worldMatrix.multiply(translation).multiply(rotation).multiply(scale);

    // right wall
    rightWall = new WebGLGeometryQuad(gl, flatTextureShaderProgram);
    rightWall.create(assetLoader.assets.starsImage);

    scale = new Matrix4().makeScale(skyBoxScale, skyBoxScale, skyBoxScale);
    rotation = new Matrix4().makeRotationY(-90);
    translation = new Matrix4().makeTranslation(skyBoxTranslate, 0, 0);

    rightWall.worldMatrix.makeIdentity();
    rightWall.worldMatrix.multiply(translation).multiply(rotation).multiply(scale);

    // back wall
    backWall = new WebGLGeometryQuad(gl, flatTextureShaderProgram);
    backWall.create(assetLoader.assets.starsImage);

    scale = new Matrix4().makeScale(skyBoxScale, skyBoxScale, skyBoxScale);
    rotation = new Matrix4().makeRotationY(-180);
    translation = new Matrix4().makeTranslation(0, 0, skyBoxTranslate);

    backWall.worldMatrix.makeIdentity();
    backWall.worldMatrix.multiply(translation).multiply(rotation).multiply(scale);

    // front wall
    frontWall = new WebGLGeometryQuad(gl, flatTextureShaderProgram);
    frontWall.create(assetLoader.assets.starsImage);

    scale = new Matrix4().makeScale(skyBoxScale, skyBoxScale, skyBoxScale);
    rotation = new Matrix4().makeRotationY(0);
    translation = new Matrix4().makeTranslation(0, 0, -skyBoxTranslate);

    frontWall.worldMatrix.makeIdentity();
    frontWall.worldMatrix.multiply(translation).multiply(rotation).multiply(scale);
}

function createPlanets() {
    let scale;
    let translation;

    for (let p of planets) {
        p.planet = new WebGLGeometryJSON(gl, pointLightShaderProgram);
        p.planet.create(assetLoader.assets.sphereJSON, assetLoader.assets[p.asset]);

        scale = new Matrix4().makeScale(p.scale, p.scale, p.scale);
        translation = new Matrix4().makeTranslation(p.translation, 0, 0);

        p.planet.worldMatrix.makeIdentity();
        p.planet.worldMatrix.multiply(translation).multiply(scale);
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

        if (p.name === 'Earth') { // rotate moon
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

    gl.useProgram(pointLightShaderProgram);
    const uniforms = pointLightShaderProgram.uniforms;
    const cameraPosition = camera.getPosition();
    gl.uniform3f(uniforms.lightPositionUniform, lightPosition.x, lightPosition.y, lightPosition.z);
    gl.uniform3f(uniforms.cameraPositionUniform, cameraPosition.x, cameraPosition.y, cameraPosition.z);

    projectionMatrix.makePerspective(45, aspectRatio, 0.1, 1000);

    // Render skybox
    gl.useProgram(flatTextureShaderProgram);

    bottomWall.render(camera, projectionMatrix, flatTextureShaderProgram);
    topWall.render(camera, projectionMatrix, flatTextureShaderProgram);
    leftWall.render(camera, projectionMatrix, flatTextureShaderProgram);
    rightWall.render(camera, projectionMatrix, flatTextureShaderProgram);
    frontWall.render(camera, projectionMatrix, flatTextureShaderProgram);
    backWall.render(camera, projectionMatrix, flatTextureShaderProgram);

    // render sun
    sun.render(camera, projectionMatrix, flatTextureShaderProgram);

    // Render moon and planets
    gl.useProgram(pointLightShaderProgram);

    moon.render(camera, projectionMatrix, pointLightShaderProgram);

    for (let p of planets) {
        p.planet.render(camera, projectionMatrix, pointLightShaderProgram);
    }

    appInput.update();
}