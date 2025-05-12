// Ethan Ayaay

class WebGLOrbitJSON {
  constructor(gl) {
      this.gl = gl;
  }

  // -----------------------------------------------------------------------------
  create(radius, segments) {
    // create vertices
    const vertices = [];

    for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * 2 * Math.PI;
        const x = radius * Math.cos(angle);
        const z = radius * Math.sin(angle);
        vertices.push(x, 0, z);
      }

    this.orbitVertices = new Float32Array(vertices)

    // bind buffer
    this.orbitBuffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.orbitBuffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, this.orbitVertices, this.gl.STATIC_DRAW);
  }

  // -------------------------------------------------------------------------
  render(camera, projectionMatrix, shaderProgram) {
      this.gl.useProgram(shaderProgram);

      const attributes = shaderProgram.attributes;
      const uniforms = shaderProgram.uniforms;

      this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.orbitBuffer);
      this.gl.vertexAttribPointer(
          attributes.vertexPositionAttribute,
          3,
          this.gl.FLOAT,
          false,
          0,
          0
      );

      this.gl.enableVertexAttribArray(attributes.vertexPositionAttribute);

      this.gl.uniformMatrix4fv(uniforms.viewMatrixUniform, false, camera.getViewMatrix().clone().transpose().elements);
      this.gl.uniformMatrix4fv(uniforms.projectionMatrixUniform, false, projectionMatrix.clone().transpose().elements);

      this.gl.drawArrays(this.gl.LINE_LOOP, 0, this.orbitVertices.length / 3);
    }
}