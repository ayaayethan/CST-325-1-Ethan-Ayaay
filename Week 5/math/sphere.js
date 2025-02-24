class Sphere {
    constructor(center = new Vector3(0, 0, 0), radius = 1, color = new Vector3(1, 1, 1), reflective = true, reflectivity = 0.8) {
        // Clone the center vector to avoid external mutations
        this.center = center.clone();
        this.radius = radius;
        this.color = color;
        this.reflective = reflective;
        this.reflectivity = reflectivity; // mirror

        // Validate and set default values if necessary
        // - Default center: Zero vector
        // - Default radius: 1
        if (!(this.center instanceof Vector3)) {
            console.warn("Invalid center provided. Setting to default zero vector.");
            this.center = new Vector3(0, 0, 0);
        }

        if (typeof this.radius !== 'number' || isNaN(this.radius)) {
            console.warn("Invalid radius provided. Setting to default value of 1.");
            this.radius = 1;
        }
    }

   /**
    * Determines whether the given ray intersects the sphere and, if so, calculates the intersection details.
    *
    * A valid intersection satisfies the following conditions:
    * 1. The intersection point is in front of the ray's origin (not behind it).
    * 2. The ray's origin is not inside the sphere.
    */
    raycast(ray) {
        // Initialize the result object with default values
        const result = {
            hit: false,      // Boolean indicating if an intersection occurred
            point: null,     // Vector3 of the intersection point
            normal: null,    // Normal vector at the intersection point
            distance: null,  // Distance from the ray origin to the intersection
        };

        // TODO: Implement the ray-sphere intersection logic

        // Recommended steps:
        // ------------------
        // 1. Understand the math: Review the basics of ray-sphere intersections. The goal is to solve
        //    for intersection points using the quadratic equation.
        //
        // 2. Identify vectors and setup: Compute the vector from the ray's origin to the sphere's center.
        //    Use this to derive the quadratic coefficients.
        //
        // 3. Compute the discriminant: Solve the quadratic equation. The discriminant determines if there
        //    are real solutions and thus potential intersections.
        //
        // 4. Analyze the discriminant:
        //    - If negative, the ray misses the sphere.  Jump to step 7.
        //    - If zero or positive, calculate intersection points.
        //
        // 5. Validate intersections: Ensure the intersection is in front of the ray and the origin is
        //    outside the sphere.
        //
        // 6. Calculate the normal vector: The normal vector is a unit vector perpendicular to the sphere's
        //    surface at the intersection point. Hint: you can do it if you know the circle's center and
        //    the intersection point.  Note that it must be normalized.
        //
        // 7. Return results: If no valid intersection:
        //      return { hit: false };
        //    If valid intersection:
        //      return { hit: true, point: <Vector3>, normal: <Vector3>, distance: <Number> };

        // clone direction and origin
        let direction = ray.direction.clone();
        let origin = ray.origin.clone();

        // calculate vector from center to origin
        let fromCenterToOrigin = origin.clone().subtract(this.center);

        // calculate coefficients
        let a = direction.dot(direction);
        let b = 2 * (direction.dot(fromCenterToOrigin));
        let c = (fromCenterToOrigin.dot(fromCenterToOrigin)) - this.radius ** 2;

        // calculate discriminant
        let discriminant = (b ** 2) - 4 * (a * c);

        if (discriminant < 0) return result; // No solutions

        let alpha;

        if (discriminant === 0) { // One solution
            alpha = (-1 * b)/(2 * a);
        } else if (discriminant > 0) { // Two solutions
            let alpha1 = ((-1 * b) + Math.sqrt(discriminant))/ (2 * a);
            let alpha2 = ((-1 * b) - Math.sqrt(discriminant))/ (2 * a);
            alpha = Math.min(alpha1, alpha2);
        }

        if (alpha < 0) return result;

        let point = origin.add(direction.multiplyScalar(alpha));
        let normal = (point.clone().subtract(this.center)).normalize()

        result.hit = true;
        result.point = point;
        result.normal = normal;
        result.distance = alpha;

        return result;
    }
}
