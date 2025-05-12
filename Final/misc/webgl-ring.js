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
    const indeces = [];

    for (let i = 0; i <= segments; i++) {
        const theta = i / segments * Math.PI * 2;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);

        // Outer edge
        vertices.push(outerRadius * cos, 0, outerRadius * sin);
        texCoords.push(0.5 + 0.5 * cos, 0.5 + 0.5 * sin);
        normals.push(0, 1, 0);

        // Inner edge
        vertices.push(innerRadius * cos, outerRadius * sin);
        texCoords.push(
          0.5 + (innerRadius/outerRadius) * 0.5 * cos,
          0.5 + (innerRadius/outerRadius) * 0.5 * sin
        );
        normals.push(0, 1, 0);

        const idx = 2 * i;
        indeces.push(idx, idx + 1);
    }

    this.vertices = new Float32Array(vertices);
    this.normals = new Float32Array(normals);
    this.texCoords = new Float32Array(texCoords);
    this.indeces = new Uint16Array(indeces);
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

    this.indexCount = this.indeces.length;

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

    // binding the position buffer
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

    // binding the normal buffer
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

    // binding the texcoord buffer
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

    this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);

    // bind ring texture
    if (this.texture && uniforms.textureUniform) {
      this.gl.activeTexture(this.gl.TEXTURE0);
      this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
      this.gl.uniform1i(uniforms.textureUniform, 0);
      this.gl.uniform1i(uniforms.hasTexture2, 0);
    }


    this.gl.uniform1f(uniforms.alphaUniform, this.alpha);

    this.gl.uniformMatrix4fv(uniforms.worldMatrixUniform, false, this.worldMatrix.clone().transpose().elements);
    this.gl.uniformMatrix4fv(uniforms.viewMatrixUniform, false, camera.getViewMatrix().clone().transpose().elements);
    this.gl.uniformMatrix4fv(uniforms.projectionMatrixUniform, false, projectionMatrix.clone().transpose().elements);

    // this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, this.vertexCount);
    this.gl.drawElements(this.gl.TRIANGLES, this.indexCount, this.gl.UNSIGNED_SHORT, 0);
  }
}