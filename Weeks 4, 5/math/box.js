/* A class representing a box object.
 *
 * @param normal A Vector3 object representing the normal direction of the plane
 * @param center A Vector3 object representing the center of the disk
 * @param radius A number to represent the radius of the disk
 */

class Box {
  constructor(minH = new Vector(0, 0, 0), maxH = new Vector(1, 1, 1)) {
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

      if (alphaExit < 0) return result; // no hit, interesction behind the ray

      let point = ray.origin.clone().add(ray.direction.multiplyScalar(alphaEnter));

      // Determine the normal based on which side of the box was hit
      let normal = new Vector3(0, 0, 0);

      if (point.x > point.y && point.x > point.z) { // If the point's x value is biggest, intersection is on left or right side
        let maxDiff = Math.abs(point.x - this.maxH.x)
        let minDiff = Math.abs(point.x - this.minH.x)

        if (maxDiff < minDiff) { // closer to max, facing right
          normal.x = 1;
        } else { // facing left
          normal.x = -1;
        }
      } else if (point.y > point.x && point.y > point.z) { // If the point's y value is biggest, intersection is on top or bottom
        let maxDiff = Math.abs(point.y - this.maxH.y)
        let minDiff = Math.abs(point.y - this.minH.y)

        if (maxDiff < minDiff) { // closer to max, facing up
          normal.y = 1;
        } else { // facing down
          normal.y = -1;
        }
      } else if (point.z > point.x && point.z > point.y) { // If the point's z value is biggest, intersections is on front or back face
        let maxDiff = Math.abs(point.z - this.maxH.z)
        let minDiff = Math.abs(point.z - this.minH.z)

        if (maxDiff < minDiff) { // closer to max, facing front
          normal.z = 1;
        } else { // facing back
          normal.z = -1;
        }
      }

      result.hit = true;
      result.point = point;
      result.normal = normal;
      result.distance = alphaEnter;

      return result;
  }
}
