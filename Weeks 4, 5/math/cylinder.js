/* A class representing a cylinder object.
 *
 * @param normal A Vector3 object representing the normal direction of the plane
 * @param center A Vector3 object representing the center of the disk
 * @param radius A number to represent the radius of the disk
 */

class Cylinder {
  constructor(center = new Vector3(0, 0, 0), radius = 1, height = 1) {
    this.center = center;
    this.height = height;
    this.radius = radius;
  }

  raycast(ray) {
      const result = {
          hit: false,
          point: null,
          normal: null,
          distance: null,
      };

      return result;
  }
}
