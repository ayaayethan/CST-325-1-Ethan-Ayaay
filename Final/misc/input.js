// Ethan Ayaay

class Input {
    // --------------------------------------------------------------------------
    constructor() {
        this.keysDown = {}; // Keys currently being held down
        this.keysPressed = {}; // Keys that have been pressed

        window.addEventListener('keydown', (e) => {
            if (!this.keysDown[e.key]) {
                this.keysPressed[e.key] = true;
            }
            this.keysDown[e.key] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keysDown[e.key] = false;
        });
    }

    isKeyPressed(key) {
        return this.keysPressed[key] === true;
    }

    update() {
        this.keysPressed = {};
    }
}

