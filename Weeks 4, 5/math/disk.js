/* A class representing a disk object.
 *
 * @param normal A Vector3 object representing the normal direction of the plane
 * @param center A Vector3 object representing the center of the disk
 * @param radius A number to represent the radius of the disk
 */

class Disk {
  constructor(normal = new Vector3(0, 1, 0), center = new Vector3(0, 0, 0), radius = 1) {
    this.normal = normal.normalize();
    this.center = center;
    this.radius = radius;
  }

  // Calculate the intersection of a ray to a disk using the formula
  // alpha = (center - origin) dot (normal) / direction dot normal
  raycast(ray) {
      const result = {
          hit: false,
          point: null,
          normal: null,
          distance: null,
      };

      let direction = ray.direction.clone();
      let origin = ray.origin.clone();

      let denom = direction.dot(this.normal);

      if (denom === 0) return result;

      let alpha = (this.center.clone().subtract(origin)).dot(this.normal) / denom;

      if (alpha <= 0) return result; // no hits

      let point = origin.clone().add(direction.multiplyScalar(alpha));

      if ((point.clone().subtract(this.center)).length() <= this.radius) { // if the distance from the center to the intersection point is less than or equal to our radius, we've hit
        result.hit = true;
        result.point = point;
        result.normal = this.normal;
        result.distance = alpha;
      }

      return result;
  }
}
