class WebGLRingJSON {
  constructor(gl) {
      this.gl = gl;
      this.worldMatrix = new Matrix4();
  }

  // -----------------------------------------------------------------------------
  create(innerRadius, outerRadius, segments, rawImage) {
    const vertices = [];
    const texCoords = [];

    for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * 2 * Math.PI;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        // Outer edge
        vertices.push(outerRadius * cos, 0, outerRadius * sin);
        texCoords.push(1.0, i / segments);

        // Inner edge
        vertices.push(innerRadius * cos, 0, innerRadius * sin);
        texCoords.push(0.0, i / segments);
    }

    this.vertices = new Float32Array(vertices);
    this.texCoords = new Float32Array(texCoords);
    this.vertexCount = (segments + 1) * 2;

    // bind buffer
    this.ringPositionBuffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.ringBuffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, this.vertices, this.gl.STATIC_DRAW);

    this.ringTexCoordBuffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.ringTexCoordBuffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, this.texCoords, this.gl.STATIC_DRAW);

    // bind texture
    if (rawImage) {
      this.texture = this.gl.createTexture();
      this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
      this.gl.pixelStorei(this.gl.UNPACK_FLIP_Y_WEBGL, true);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.REPEAT);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.REPEAT);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR_MIPMAP_LINEAR);
      this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
      this.gl.texImage2D(
          this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA,
          this.gl.UNSIGNED_BYTE,
          rawImage
      );
      this.gl.generateMipmap(this.gl.TEXTURE_2D);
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

    // binding the texcoord buffer
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.ringTexCoordBuffer);
    this.gl.vertexAttribPointer(
        attributes.texAttribLocation,
        2,
        this.gl.FLOAT,
        false,
        0,
        0
    );
    this.gl.enableVertexAttribArray(attributes.texAttribLocation);

    // bind ring texture
    if (this.texture && uniforms.textureUniform) {
      this.gl.activeTexture(this.gl.TEXTURE0);
      this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);
      this.gl.uniform1i(uniforms.textureUniform, 0);
    }

    this.gl.uniformMatrix4fv(uniforms.worldMatrixUniform, false, this.worldMatrix.clone().transpose().elements);
    this.gl.uniformMatrix4fv(uniforms.viewMatrixUniform, false, camera.getViewMatrix().clone().transpose().elements);
    this.gl.uniformMatrix4fv(uniforms.projectionMatrixUniform, false, projectionMatrix.clone().transpose().elements);

    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, this.vertexCount);
  }
}