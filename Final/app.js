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

let mercury = null;
let venus = null;
let earth = null;
let mars = null;
let jupiter = null;
let saturn = null;
let uranus = null;
let neptune = null;

// walls for skybox
const skyBoxScale = 100;
const skyBoxTranslate = 100;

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
    // Mercury
    mercury = new WebGLGeometryJSON(gl, pointLightShaderProgram);
    mercury.create(assetLoader.assets.sphereJSON, assetLoader.assets.mercuryImage);

    let scale = new Matrix4().makeScale(planetScale, planetScale, planetScale);
    let translation = new Matrix4().makeTranslation(13, 0, 0);

    mercury.worldMatrix.makeIdentity();
    mercury.worldMatrix.multiply(translation).multiply(scale);

    // Venus
    venus = new WebGLGeometryJSON(gl, pointLightShaderProgram);
    venus.create(assetLoader.assets.sphereJSON, assetLoader.assets.venusImage);

    scale = new Matrix4().makeScale(planetScale, planetScale, planetScale);
    translation = new Matrix4().makeTranslation(23, 0, 0);

    venus.worldMatrix.makeIdentity();
    venus.worldMatrix.multiply(translation).multiply(scale);

    // Earth
    earth = new WebGLGeometryJSON(gl, pointLightShaderProgram);
    earth.create(assetLoader.assets.sphereJSON, assetLoader.assets.earthImage);

    scale = new Matrix4().makeScale(planetScale, planetScale, planetScale);
    translation = new Matrix4().makeTranslation(33, 0, 0);

    earth.worldMatrix.makeIdentity();
    earth.worldMatrix.multiply(translation).multiply(scale);

    // Mars
    mars = new WebGLGeometryJSON(gl, pointLightShaderProgram);
    mars.create(assetLoader.assets.sphereJSON, assetLoader.assets.marsImage);

    scale = new Matrix4().makeScale(planetScale, planetScale, planetScale);
    translation = new Matrix4().makeTranslation(43, 0, 0);

    mars.worldMatrix.makeIdentity();
    mars.worldMatrix.multiply(translation).multiply(scale);

    // Jupiter
    jupiter = new WebGLGeometryJSON(gl, pointLightShaderProgram);
    jupiter.create(assetLoader.assets.sphereJSON, assetLoader.assets.jupiterImage);

    scale = new Matrix4().makeScale(jupiterScale, jupiterScale, jupiterScale);
    translation = new Matrix4().makeTranslation(63, 0, 0);

    jupiter.worldMatrix.makeIdentity();
    jupiter.worldMatrix.multiply(translation).multiply(scale);

    // Saturn
    saturn = new WebGLGeometryJSON(gl, pointLightShaderProgram);
    saturn.create(assetLoader.assets.sphereJSON, assetLoader.assets.saturnImage);

    scale = new Matrix4().makeScale(planetScale, planetScale, planetScale);
    translation = new Matrix4().makeTranslation(73, 0, 0);

    saturn.worldMatrix.makeIdentity();
    saturn.worldMatrix.multiply(translation).multiply(scale);

    // Uranus
    uranus = new WebGLGeometryJSON(gl, pointLightShaderProgram);
    uranus.create(assetLoader.assets.sphereJSON, assetLoader.assets.uranusImage);

    scale = new Matrix4().makeScale(planetScale, planetScale, planetScale);
    translation = new Matrix4().makeTranslation(83, 0, 0);

    uranus.worldMatrix.makeIdentity();
    uranus.worldMatrix.multiply(translation).multiply(scale);

    // Neptune
    neptune = new WebGLGeometryJSON(gl, pointLightShaderProgram);
    neptune.create(assetLoader.assets.sphereJSON, assetLoader.assets.neptuneImage);

    scale = new Matrix4().makeScale(planetScale, planetScale, planetScale);
    translation = new Matrix4().makeTranslation(93, 0, 0);

    neptune.worldMatrix.makeIdentity();
    neptune.worldMatrix.multiply(translation).multiply(scale);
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
    // Mercury
    let orbitRotation = new Matrix4().makeRotationY(yaw);
    let axisRotation = new Matrix4().makeRotationY(yaw);
    let scale = new Matrix4().makeScale(planetScale, planetScale, planetScale);
    let translation = new Matrix4().makeTranslation(13, 0, 0);

    mercury.worldMatrix.makeIdentity();
    mercury.worldMatrix.multiply(orbitRotation).multiply(translation).multiply(axisRotation).multiply(scale);

    // Venus
    orbitRotation = new Matrix4().makeRotationY(yaw * 0.732);
    axisRotation = new Matrix4().makeRotationY(yaw);
    scale = new Matrix4().makeScale(planetScale, planetScale, planetScale);
    translation = new Matrix4().makeTranslation(23, 0, 0);

    venus.worldMatrix.makeIdentity();
    venus.worldMatrix.multiply(orbitRotation).multiply(translation).multiply(axisRotation).multiply(scale);

    // Earth
    orbitRotation = new Matrix4().makeRotationY(yaw * 0.622);
    axisRotation = new Matrix4().makeRotationY(yaw);
    scale = new Matrix4().makeScale(planetScale, planetScale, planetScale);
    translation = new Matrix4().makeTranslation(33, 0, 0);

    earth.worldMatrix.makeIdentity();
    earth.worldMatrix.multiply(orbitRotation).multiply(translation).multiply(axisRotation).multiply(scale);

    // Moon
    let moonTranslation = new Matrix4().makeTranslation(3.5, 0, 0);
    let moonOrbit = new Matrix4().makeRotationY(yaw);
    let moonRotation = new Matrix4().makeRotationY(yaw * 0.4);
    scale = new Matrix4().makeScale(moonScale, moonScale, moonScale);

    moon.worldMatrix.makeIdentity();
    moon.worldMatrix.multiply(orbitRotation).multiply(translation).multiply(moonOrbit).multiply(moonTranslation).multiply(moonRotation).multiply(scale);

    // Mars
    orbitRotation = new Matrix4().makeRotationY(yaw * 0.503);
    axisRotation = new Matrix4().makeRotationY(yaw);
    scale = new Matrix4().makeScale(planetScale, planetScale, planetScale);
    translation = new Matrix4().makeTranslation(43, 0, 0);

    mars.worldMatrix.makeIdentity();
    mars.worldMatrix.multiply(orbitRotation).multiply(translation).multiply(axisRotation).multiply(scale);

    // Jupiter
    orbitRotation = new Matrix4().makeRotationY(yaw * 0.273);
    axisRotation = new Matrix4().makeRotationY(yaw);
    scale = new Matrix4().makeScale(jupiterScale, jupiterScale, jupiterScale);
    translation = new Matrix4().makeTranslation(63, 0, 0);

    jupiter.worldMatrix.makeIdentity();
    jupiter.worldMatrix.multiply(orbitRotation).multiply(translation).multiply(axisRotation).multiply(scale);

    // Saturn
    orbitRotation = new Matrix4().makeRotationY(yaw * 0.202);
    axisRotation = new Matrix4().makeRotationY(yaw);
    scale = new Matrix4().makeScale(planetScale, planetScale, planetScale);
    translation = new Matrix4().makeTranslation(73, 0, 0);

    saturn.worldMatrix.makeIdentity();
    saturn.worldMatrix.multiply(orbitRotation).multiply(translation).multiply(axisRotation).multiply(scale);

    // Uranus
    orbitRotation = new Matrix4().makeRotationY(yaw * 0.142);
    axisRotation = new Matrix4().makeRotationY(yaw);
    scale = new Matrix4().makeScale(planetScale, planetScale, planetScale);
    translation = new Matrix4().makeTranslation(83, 0, 0);

    uranus.worldMatrix.makeIdentity();
    uranus.worldMatrix.multiply(orbitRotation).multiply(translation).multiply(axisRotation).multiply(scale);

    // Neptune
    orbitRotation = new Matrix4().makeRotationY(yaw * 0.113);
    axisRotation = new Matrix4().makeRotationY(yaw);
    scale = new Matrix4().makeScale(planetScale, planetScale, planetScale);
    translation = new Matrix4().makeTranslation(93, 0, 0);

    neptune.worldMatrix.makeIdentity();
    neptune.worldMatrix.multiply(orbitRotation).multiply(translation).multiply(axisRotation).multiply(scale);
}

// -------------------------------------------------------------------------
function updateAndRender() {
    requestAnimationFrame(updateAndRender);
    yaw += 0.3;

    resizeCanvas(gl.canvas);
    const aspectRatio = gl.canvas.width / gl.canvas.height;

    rotateSun();
    rotateAndOrbitPlanets();

    // const earthWorldPos = earth.worldMatrix.multiplyVector(new Vector4(0, 0, 0, 1));
    // camera.cameraTarget = earthWorldPos;
    // camera.maxDistance = 25;

    time.update();
    camera.update();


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

    // Render planets
    gl.useProgram(pointLightShaderProgram);
    mercury.render(camera, projectionMatrix, pointLightShaderProgram);
    venus.render(camera, projectionMatrix, pointLightShaderProgram);
    earth.render(camera, projectionMatrix, pointLightShaderProgram);
    mars.render(camera, projectionMatrix, pointLightShaderProgram);
    jupiter.render(camera, projectionMatrix, pointLightShaderProgram);
    saturn.render(camera, projectionMatrix, pointLightShaderProgram);
    uranus.render(camera, projectionMatrix, pointLightShaderProgram);
    neptune.render(camera, projectionMatrix, pointLightShaderProgram);
    moon.render(camera, projectionMatrix, pointLightShaderProgram);
}