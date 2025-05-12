// Ethan Ayaay

class WebGLRingJSON {
  constructor(gl) {
      this.gl = gl;
      this.worldMatrix = new Matrix4();
      this.alpha = 1.0;
  }

  // -----------------------------------------------------------------------------
  create(innerRadius, outerRadius, segments, rawImage) {
    const vertices = [];
    const texCoords = [];
    const normals = [];
    const indices = [];

    for (let i = 0; i <= segments; i++) {
        const theta = i / segments * Math.PI * 2;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);

        const u = i / segments;

        // Outer edge
        vertices.push(outerRadius * cos, 0, outerRadius * sin);
        texCoords.push(0, u);
        normals.push(1, 0, 0);

        // Inner edge
        vertices.push(innerRadius * cos, 0, innerRadius * sin);
        texCoords.push(1, u);
        normals.push(1, 0, 0);
    }

    for (let i = 0; i < segments; i++) {
      const idx = i * 2;

      const outerCurrent = idx;
      const innerCurrent = idx + 1;
      const outerNext = idx + 2;
      const innerNext = idx + 3;

      // Triangle 1
      indices.push(outerCurrent, innerCurrent, outerNext);
      // Triangle 2
      indices.push(outerNext, innerCurrent, innerNext);
    }

    this.vertices = new Float32Array(vertices);
    this.normals = new Float32Array(normals);
    this.texCoords = new Float32Array(texCoords);
    this.indices = new Uint16Array(indices);
    this.vertexCount = (segments + 1) * 2;

    // bind buffer
    this.ringPositionBuffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.ringPositionBuffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, this.vertices, this.gl.STATIC_DRAW);

    this.ringTexCoordBuffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.ringTexCoordBuffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, this.texCoords, this.gl.STATIC_DRAW);

    // bind normals
    this.normalBuffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.normalBuffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, this.normals, this.gl.STATIC_DRAW);

    // bind indeces
    this.indexBuffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
    this.gl.bufferData(this.gl.ELEMENT_ARRAY_BUFFER, this.indices, this.gl.STATIC_DRAW);

    this.indexCount = this.indices.length;

    // bind texture
    if (rawImage) {
      this.texture = this.gl.createTexture();
      this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
      this.gl.pixelStorei(this.gl.UNPACK_FLIP_Y_WEBGL, true);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.CLAMP_TO_EDGE);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.CLAMP_TO_EDGE);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
      this.gl.texImage2D(
          this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA,
          this.gl.UNSIGNED_BYTE,
          rawImage
      );
      this.gl.bindTexture(this.gl.TEXTURE_2D, null);
    }
  }

  // -------------------------------------------------------------------------
  render(camera, projectionMatrix, shaderProgram) {
    this.gl.useProgram(shaderProgram);

    const attributes = shaderProgram.attributes;
    const uniforms = shaderProgram.uniforms;

    // bind position vertices
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.ringPositionBuffer);
    this.gl.vertexAttribPointer(
        attributes.vertexPositionAttribute,
        3,
        this.gl.FLOAT,
        false,
        0,
        0
    );
    this.gl.enableVertexAttribArray(attributes.vertexPositionAttribute);

    // Bind and set the vertex normals if this attribute exists
    if (attributes.vertexNormalsAttribute !== undefined && attributes.vertexNormalsAttribute !== -1) {
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.normalBuffer);
        this.gl.vertexAttribPointer(
            attributes.vertexNormalsAttribute,
            3,
            this.gl.FLOAT,
            false,
            0,
            0
        );
        this.gl.enableVertexAttribArray(attributes.vertexNormalsAttribute);
    }

    // Bind and set the texture coordinates if this attribute exists
    if (attributes.vertexTexcoordsAttribute !== undefined && attributes.vertexTexcoordsAttribute !== -1) {
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.ringTexCoordBuffer);
        this.gl.vertexAttribPointer(
            attributes.vertexTexcoordsAttribute,
            2,
            this.gl.FLOAT,
            false,
            0,
            0
        );
        this.gl.enableVertexAttribArray(attributes.vertexTexcoordsAttribute);
    }

    // bind indices
    this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);

    // bind ring texture
    if (this.texture && uniforms.textureUniform) {
      this.gl.activeTexture(this.gl.TEXTURE0);
      this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
      this.gl.uniform1i(uniforms.textureUniform, 0);
    }

    this.gl.uniform1f(uniforms.alphaUniform, this.alpha);

    this.gl.uniformMatrix4fv(uniforms.worldMatrixUniform, false, this.worldMatrix.clone().transpose().elements);
    this.gl.uniformMatrix4fv(uniforms.viewMatrixUniform, false, camera.getViewMatrix().clone().transpose().elements);
    this.gl.uniformMatrix4fv(uniforms.projectionMatrixUniform, false, projectionMatrix.clone().transpose().elements);

    this.gl.drawElements(this.gl.TRIANGLES, this.indexCount, this.gl.UNSIGNED_SHORT, 0);
  }
}