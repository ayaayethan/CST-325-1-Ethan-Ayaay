/*
 * An object representing a Camera with position and orientation.
 */

class Camera {
  constructor(input) {
    // The following two parameters will be used to create the cameraWorldMatrix in this.update()
    this.cameraYaw = 0;
    this.cameraPosition = new Vector3();

    this.cameraWorldMatrix = new Matrix4();

    this.input = input;
  }

  // -------------------------------------------------------------------------
  getViewMatrix() {
    return this.cameraWorldMatrix.clone().inverse();
  }

  // -------------------------------------------------------------------------
  getForward() {
    // todo #6 - pull out the forward direction from the world matrix and return as a vector
    //         - recall that the camera looks in the "backwards" direction

    // get z-axis and negate values since camera is looking in -z direction
    let x = -this.cameraWorldMatrix.getElement(0, 2);
    let y = -this.cameraWorldMatrix.getElement(1, 2);
    let z = -this.cameraWorldMatrix.getElement(2, 2);

    return new Vector3(x, y, z);
  }

  // -------------------------------------------------------------------------
  update(dt) {
    const currentForward = this.getForward();

    if (this.input.up || this.input.w) {
      // todo #7 - move the camera position a little bit in its forward direction
      this.cameraPosition.add(currentForward.multiplyScalar(0.03));
    }

    if (this.input.down || this.input.s) {
      // todo #7 - move the camera position a little bit in its backward direction
      this.cameraPosition.add(currentForward.negate().multiplyScalar(0.03));
    }

    if (this.input.left || this.input.a) {
      // todo #8 - add a little bit to the current camera yaw
      this.cameraYaw += 0.6;
    }

    if (this.input.right || this.input.d) {
      // todo #8 - subtract a little bit from the current camera yaw
      this.cameraYaw -= 0.6;
    }

    // todo #7 - create the cameraWorldMatrix from scratch based on this.cameraPosition
    this.cameraWorldMatrix.makeTranslation(this.cameraPosition);

    // todo #8 - create a rotation matrix based on cameraYaw and apply it to the cameraWorldMatrix
    // (order matters!)
    let rotation = new Matrix4().makeRotationY(this.cameraYaw);
    this.cameraWorldMatrix.multiply(rotation);
  }
}
