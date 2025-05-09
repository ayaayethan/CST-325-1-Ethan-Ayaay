// Ethan Ayaay

class Input {
    // --------------------------------------------------------------------------
    constructor() {
        this.keysDown = {};
        this.keysPressed = {};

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

