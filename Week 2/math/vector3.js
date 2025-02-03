/*
 * An "object" representing a 3d vector to make operations simple and concise.
 *
 * Similar to how we work with plain numbers, we will work with vectors as
 * an entity unto itself.  Note the syntax below: var Vector3 = function...
 * This is different than you might be used to in most programming languages.
 * Here, the function is meant to be instantiated rather than called and the
 * instantiation process IS similar to other object oriented languages => new Vector3()
 */

class Vector3 {
    constructor(x = 0, y = 0, z = 0) {
        this.x = x;
        this.y = y;
        this.z = z;
        // todo - make sure to set a default value in case x, y, or z is not passed in
    }

    //-----------------------------------------------------------------------------
    set(x, y, z) {
        // todo set 'this' object's values to those from x, y, and z
        this.x = x;
        this.y = y;
        this.z = z;

        return this;
    }

    //-----------------------------------------------------------------------------
    clone() {
        return new Vector3(this.x, this.y, this.z);
    }

    //-----------------------------------------------------------------------------
    copy(other) {
        // copy the values from other into 'this'
        this.x = other.x;
        this.y = other.y;
        this.z = other.z;

        return this;
    }

    //-----------------------------------------------------------------------------
    negate() {
        // multiply 'this' vector by -1
        // This SHOULD change the values of this.x, this.y, and this.z
        this.x *= -1;
        this.y *= -1;
        this.z *= -1;

        return this;
    }

    //-----------------------------------------------------------------------------
    add(v) {
        // todo - add v to 'this' vector
        // This SHOULD change the values of this.x, this.y, and this.z
        this.x += v.x;
        this.y += v.y;
        this.z += v.z;

        return this;
    }

    //-----------------------------------------------------------------------------
    subtract(v) {
        // todo - subtract v from 'this' vector
        // This SHOULD change the values of this.x, this.y, and this.z
        this.x -= v.x;
        this.y -= v.y;
        this.z -= v.z;

        return this;
    }

    //-----------------------------------------------------------------------------
    multiplyScalar(scalar) {
        // multiply 'this' vector by "scalar"
        // This SHOULD change the values of this.x, this.y, and this.z
        this.x *= scalar;
        this.y *= scalar;
        this.z *= scalar;

        return this;
    }

    //-----------------------------------------------------------------------------
    length() {
        // todo - return the magnitude (A.K.A. length) of 'this' vector
        // This should NOT change the values of this.x, this.y, and this.z
        let xSquared = Math.pow(this.x, 2);
        let ySquared = Math.pow(this.y, 2);
        let zSquared = Math.pow(this.z, 2);

        return Math.sqrt(xSquared + ySquared + zSquared);
    }

    //-----------------------------------------------------------------------------
    lengthSqr() {
        // todo - return the squared magnitude of this vector ||v||^2
        // This should NOT change the values of this.x, this.y, and this.z

        // There are many occasions where knowing the exact length is unnecessary
        // and the square can be substituted instead (for performance reasons).
        // This function should NOT have to take the square root of anything.

        let xSquared = Math.pow(this.x, 2);
        let ySquared = Math.pow(this.y, 2);
        let zSquared = Math.pow(this.z, 2);

        return xSquared + ySquared + zSquared;
    }

    //-----------------------------------------------------------------------------
    normalize() {
        // todo - Change the components of this vector so that its magnitude will equal 1.
        // This SHOULD change the values of this.x, this.y, and this.z
        let magnitude = this.length();

        this.x *= (1/magnitude);
        this.y *= (1/magnitude);
        this.z *= (1/magnitude);

        return this;
    }

    //-----------------------------------------------------------------------------
    dot(other) {
        // todo - return the dot product between this vector and "other"
        // This should NOT change the values of this.x, this.y, and this.z
        let xProduct = this.x * other.x;
        let yProduct = this.y * other.y;
        let zProduct = this.z * other.z;

        return xProduct + yProduct + zProduct;
    }

    //=============================================================================
    // The functions below must be completed in order to receive an "A"


    //-----------------------------------------------------------------------------
    rescale(newScale) {
        // todo - Change this vector's length to be newScale
        let length = this.length();
        let mult = newScale / length;

        this.x *= mult;
        this.y *= mult;
        this.z *= mult;

        return this;
    }

    //-----------------------------------------------------------------------------
    static fromTo(fromPoint, toPoint) {
        if (!(fromPoint instanceof Vector3) || !(toPoint instanceof Vector3)) {
            console.error("fromTo requires two vectors: 'from' and 'to'");
        }
        // todo - return the vector that goes from "fromPoint" to "toPoint"
        //        NOTE - "fromPoint" and "toPoint" should not be altered

        let x = toPoint.x - fromPoint.x;
        let y = toPoint.y - fromPoint.y;
        let z = toPoint.z - fromPoint.z;

        return new Vector3(x, y, z);
    }

    //-----------------------------------------------------------------------------
    static angle(v1, v2) {
        // todo - calculate the angle in degrees between vectors v1 and v2. Do NOT
        //        change any values on the vectors themselves
        let dotProduct = v1.dot(v2);

        let length1 = v1.length();
        let length2 = v2.length();

        return Math.acos(dotProduct/(length1 * length2)) * (180 / Math.PI);

    }

    //-----------------------------------------------------------------------------
    static project(vectorToProject, otherVector) {
        // todo - return a vector that points in the same direction as "otherVector"
        //        but whose length is the projection of "vectorToProject" onto "otherVector"
        //        NOTE - "vectorToProject" and "otherVector" should NOT be altered (i.e. use clone)
        //        See "Vector Projection Slides" under "Extras" for more info.

        // Formula: (A dot Bhat) * Bhat

        let vectorA = vectorToProject.clone();
        let vectorB = otherVector.clone().normalize();

        let dotProduct = vectorA.dot(vectorB);

        return vectorB.multiplyScalar(dotProduct);
    }
}
