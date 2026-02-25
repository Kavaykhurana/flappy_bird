export class InputHandler {
    constructor() {
        this.isFlapped = false; // Trigger flag consumed by game loop
        
        // Pre-bind context to avoid rebinding in event listeners
        this.handleAction = this.handleAction.bind(this);
        
        this.bindEvents();
    }

    bindEvents() {
        // Keyboard spacebar
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault(); // Stop page scrolling
                this.handleAction();
            }
        });

        // Mouse click on canvas or empty space
        window.addEventListener('mousedown', (e) => {
            // Ignore UI button clicks
            if (e.target.tagName !== 'BUTTON') {
                this.handleAction();
            }
        });

        // Touch tap on canvas
        const canvas = document.getElementById('game-canvas');
        if (canvas) {
            canvas.addEventListener('touchstart', (e) => {
                // Ignore UI button taps
                if (e.target.tagName !== 'BUTTON') {
                    // Prevent default to prevent emulated mousedown and scrolling
                    e.preventDefault();
                    this.handleAction();
                }
            }, { passive: false });
        }
    }

    handleAction() {
        this.isFlapped = true;
    }

    // Called once per frame in update loop
    pollFlap() {
        if (this.isFlapped) {
            this.isFlapped = false;
            return true;
        }
        return false;
    }
    
    // Clear out residual input across state transitions
    reset() {
        this.isFlapped = false;
    }
}
