// Ethan Ayaay

'use strict'

let gl;

const appInput = new Input();
const time = new Time();
const camera = new OrbitCamera(appInput);
const assetLoader = new AssetLoader();

// sun and moon
let sun = null;
let moon = null;

// planets
let mercury = null;
let venus = null;
let earth = null;
let mars = null;
let jupiter = null;
let saturn = null;
let uranus = null;
let neptune = null;

// walls for skybox
let topWall = null;
let bottomWall = null;
let leftWall = null;
let rightWall = null;
let frontWall = null;
let backWall = null;

const projectionMatrix = new Matrix4();
const lightPosition = new Vector4(0, 0, 0, 0);
const originalLightPosition = lightPosition.clone();

// the shader that will be used by each piece of geometry (they could each use their own shader but in this case it will be the same)
let phongShaderProgram;
let flatShaderProgram;
let flatTextureShaderProgram;

// auto start the app when the html page is ready
window.onload = window['initializeAndStartRendering'];

// List of assets to load
const assetList = [
    { name: 'phongTextVS', url: './shaders/phong.vs.glsl', type: 'text' },
    { name: 'phongTextFS', url: './shaders/phong.pointlit.fs.glsl', type: 'text' },
    { name: 'flatColorTextVS', url: './shaders/flat.color.vs.glsl', type: 'text'},
    { name: 'flatColorTextFS', url: './shaders/flat.color.fs.glsl', type: 'text'},
    { name: 'flatTextureTextVS', url: './shaders/flat.texture.vs.glsl', type: 'text'},
    { name: 'flatTextureTextFS', url: './shaders/flat.texture.fs.glsl', type: 'text'},
    { name: 'sphereJSON', url: './data/sphere.json', type: 'json' },
    { name: 'starsImage', url: './data/stars.jpg', type: 'image'},
    { name: 'sunImage', url: './data/sun.jpg', type: 'image'},
    { name: 'mercuryImage', url: './data/mercury.jpg', type: 'image'}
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
    const phongTextVS = assetLoader.assets.phongTextVS;
    const phongTextFS = assetLoader.assets.phongTextFS;

    phongShaderProgram = createCompiledAndLinkedShaderProgram(gl, phongTextVS, phongTextFS);

    phongShaderProgram.attributes = {
        vertexPositionAttribute: gl.getAttribLocation(phongShaderProgram, "aVertexPosition"),
        vertexNormalsAttribute: gl.getAttribLocation(phongShaderProgram, "aNormal"),
        vertexTexcoordsAttribute: gl.getAttribLocation(phongShaderProgram, "aTexcoords")
    };

    phongShaderProgram.uniforms = {
        worldMatrixUniform: gl.getUniformLocation(phongShaderProgram, "uWorldMatrix"),
        viewMatrixUniform: gl.getUniformLocation(phongShaderProgram, "uViewMatrix"),
        projectionMatrixUniform: gl.getUniformLocation(phongShaderProgram, "uProjectionMatrix"),
        lightPositionUniform: gl.getUniformLocation(phongShaderProgram, "uLightPosition"),
        cameraPositionUniform: gl.getUniformLocation(phongShaderProgram, "uCameraPosition"),
        textureUniform: gl.getUniformLocation(phongShaderProgram, "uTexture"),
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
    bottomWall = new WebGLGeometryQuad(gl, phongShaderProgram);
    bottomWall.create(assetLoader.assets.starsImage);

    let scale = new Matrix4().makeScale(100.0, 100.0, 100.0);
    let rotation = new Matrix4().makeRotationX(-90);
    let translation = new Matrix4().makeTranslation(0, -100.0, 0);

    bottomWall.worldMatrix.makeIdentity();
    bottomWall.worldMatrix.multiply(translation).multiply(rotation).multiply(scale);

    // top wall
    topWall = new WebGLGeometryQuad(gl, phongShaderProgram);
    topWall.create(assetLoader.assets.starsImage);

    scale = new Matrix4().makeScale(100.0, 100.0, 100.0);
    rotation = new Matrix4().makeRotationX(90);
    translation = new Matrix4().makeTranslation(0, 100.0, 0);

    topWall.worldMatrix.makeIdentity();
    topWall.worldMatrix.multiply(translation).multiply(rotation).multiply(scale);

    // left wall
    leftWall = new WebGLGeometryQuad(gl, phongShaderProgram);
    leftWall.create(assetLoader.assets.starsImage);

    scale = new Matrix4().makeScale(100.0, 100.0, 100.0);
    rotation = new Matrix4().makeRotationY(90);
    translation = new Matrix4().makeTranslation(-100.0, 0, 0);

    leftWall.worldMatrix.makeIdentity();
    leftWall.worldMatrix.multiply(translation).multiply(rotation).multiply(scale);

    // right wall
    rightWall = new WebGLGeometryQuad(gl, phongShaderProgram);
    rightWall.create(assetLoader.assets.starsImage);

    scale = new Matrix4().makeScale(100.0, 100.0, 100.0);
    rotation = new Matrix4().makeRotationY(-90);
    translation = new Matrix4().makeTranslation(100.0, 0, 0);

    rightWall.worldMatrix.makeIdentity();
    rightWall.worldMatrix.multiply(translation).multiply(rotation).multiply(scale);

    // back wall
    backWall = new WebGLGeometryQuad(gl, phongShaderProgram);
    backWall.create(assetLoader.assets.starsImage);

    scale = new Matrix4().makeScale(100.0, 100.0, 100.0);
    rotation = new Matrix4().makeRotationY(-180);
    translation = new Matrix4().makeTranslation(0, 0, 100.0);

    backWall.worldMatrix.makeIdentity();
    backWall.worldMatrix.multiply(translation).multiply(rotation).multiply(scale);

    // front wall
    frontWall = new WebGLGeometryQuad(gl, phongShaderProgram);
    frontWall.create(assetLoader.assets.starsImage);

    scale = new Matrix4().makeScale(100.0, 100.0, 100.0);
    rotation = new Matrix4().makeRotationY(0);
    translation = new Matrix4().makeTranslation(0, 0, -100.0);

    frontWall.worldMatrix.makeIdentity();
    frontWall.worldMatrix.multiply(translation).multiply(rotation).multiply(scale);
}

function createPlanets() {
    // Mercury
    mercury = new WebGLGeometryJSON(gl, phongShaderProgram);
    mercury.create(assetLoader.assets.sphereJSON, assetLoader.assets.mercuryImage);

    let scale = new Matrix4().makeScale(0.03, 0.03, 0.03);
    let translation = new Matrix4().makeTranslation(10, 0, 0);

    mercury.worldMatrix.makeIdentity();
    mercury.worldMatrix.multiply(translation).multiply(scale);
}

// -------------------------------------------------------------------------
function createScene() {
    createSkyBox();
    createPlanets();

    // create sun
    sun = new WebGLGeometryJSON(gl, flatTextureShaderProgram);
    sun.create(assetLoader.assets.sphereJSON, assetLoader.assets.sunImage);

    let scale = new Matrix4().makeScale(0.08, 0.08, 0.08);
    let translation = new Matrix4().makeTranslation(0, 0, 0);

    sun.worldMatrix.makeIdentity();
    sun.worldMatrix.multiply(translation).multiply(scale);
}

function rotateLight() {
    yaw += 0.5;
    let pitchRotation = new Matrix4().makeRotationX(pitch);
    let yawRotation = new Matrix4().makeRotationY(yaw);
    let rotation = yawRotation.multiply(pitchRotation);
    let lightRotation = rotation.multiplyVector(originalLightPosition);

    lightPosition.set(lightRotation.x, lightRotation.y, lightRotation.z, lightRotation.w)

}

// -------------------------------------------------------------------------
function updateAndRender() {
    requestAnimationFrame(updateAndRender);

    resizeCanvas(gl.canvas);
    const aspectRatio = gl.canvas.width / gl.canvas.height;

    time.update();
    camera.update(time.deltaTime);

    // specify what portion of the canvas we want to draw to (all of it, full width and height)
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);

    // this is a new frame so let's clear out whatever happened last frame
    gl.clearColor(0.707, 0.707, 1, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.useProgram(phongShaderProgram);
    const uniforms = phongShaderProgram.uniforms;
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
    gl.useProgram(phongShaderProgram);
    mercury.render(camera, projectionMatrix, phongShaderProgram);

}