/* A class representing a box object.
 *
 * @param normal A Vector3 object representing the normal direction of the plane
 * @param center A Vector3 object representing the center of the disk
 * @param radius A number to represent the radius of the disk
 */

class Box {
  constructor(minH = new Vector3(0, 0, 0), maxH = new Vector3(1, 1, 1)) {
    this.minH = minH;
    this.maxH = maxH;
  }

  raycast(ray) {
      const result = {
          hit: false,
          point: null,
          normal: null,
          distance: null,
      };

      // Plan: Calculate intersection of the x, y, and z planes and see if the
      // ray intersects all at once

      // x intersections
      let x1 = (this.minH.x - ray.origin.x) / ray.direction.x;
      let x2 = (this.maxH.x - ray.origin.x) / ray.direction.x;

      let xEnter = Math.min(x1, x2); // x intersection entry point is the smallest between the 2
      let xExit = Math.max(x1, x2); // x intersection exit point is the largest between the 2

      // y intersections
      let y1 = (this.minH.y - ray.origin.y) / ray.direction.y;
      let y2 = (this.maxH.y - ray.origin.y) / ray.direction.y;

      let yEnter = Math.min(y1, y2);
      let yExit = Math.max(y1, y2);

      //z intersections
      let z1 = (this.minH.z - ray.origin.z) / ray.direction.z;
      let z2 = (this.maxH.z - ray.origin.z) / ray.direction.z;

      let zEnter = Math.min(z1, z2);
      let zExit = Math.max(z1, z2);

      // Common interval
      let alphaEnter = Math.max(xEnter, yEnter, zEnter);
      let alphaExit = Math.min(xExit, yExit, zExit);

      if (alphaExit < 0 || alphaEnter > alphaExit) return result; // no hit, interesction behind the ray

      let point = ray.origin.clone().add(ray.direction.multiplyScalar(alphaEnter));


      // Determine the normal based on which side of the box was hit

      // Calculate the difference between each point's coordinate to each face
      let dxMin = Math.abs(point.x - this.minH.x);
      let dxMax = Math.abs(point.x - this.maxH.x);
      let dyMin = Math.abs(point.y - this.minH.y);
      let dyMax = Math.abs(point.y - this.maxH.y);
      let dzMin = Math.abs(point.z - this.minH.z);
      let dzMax = Math.abs(point.z - this.maxH.z);

      let minDiff = Math.min(dxMin, dxMax, dyMin, dyMax, dzMin, dzMax);
      let normal = new Vector3(0, 0, 0);

      // Whichever the smallest difference is, is the face the intersection is closest to

      if (minDiff === dxMin) {
          normal = new Vector3(-1, 0, 0);
      } else if (minDiff === dxMax) {
          normal = new Vector3(1, 0, 0);
      } else if (minDiff === dyMin) {
          normal = new Vector3(0, -1, 0);
      } else if (minDiff === dyMax) {
          normal = new Vector3(0, 1, 0);
      } else if (minDiff === dzMin) {
          normal = new Vector3(0, 0, -1);
      } else if (minDiff === dzMax) {
          normal = new Vector3(0, 0, 1);
      }

      result.hit = true;
      result.point = point;
      result.normal = normal;
      result.distance = alphaEnter;

      return result;
  }
}
