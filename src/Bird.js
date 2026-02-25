import { CANVAS_WIDTH, CANVAS_HEIGHT } from './DifficultyConfig.js';

export class Bird {
    constructor() {
        this.x = CANVAS_WIDTH * 0.25; // Constant horizontal position
        this.radius = 15;        // Visual radius
        this.hitboxRadius = 12;  // 80% for forgiving collisions
        
        // Physics state
        this.y = CANVAS_HEIGHT / 2;
        this.velocity = 0;
        this.rotation = 0;
        this.isAlive = true;
        
        // Configured by Game based on difficulty
        this.gravity = 0;
        this.jumpForce = 0;
        this.terminalVelocity = 12; // Max fall speed

        // Animation state
        this.flapTimer = 0;
        this.immunityFrames = 3; // Grace period on start
    }

    setDifficultyParams(config) {
        this.gravity = config.gravity;
        this.jumpForce = config.jumpForce;
    }

    reset() {
        this.y = CANVAS_HEIGHT / 2;
        this.velocity = 0;
        this.rotation = 0;
        this.isAlive = true;
        this.flapTimer = 0;
        this.immunityFrames = 3;
    }

    flap() {
        if (!this.isAlive) return;
        this.velocity = this.jumpForce;
        this.flapTimer = 15; // Set frames for wing animation
    }

    update(deltaTime, inMenu = false) {
        if (this.immunityFrames > 0 && !inMenu) {
            this.immunityFrames--;
        }

        // Base physics step assumes 60fps (16.66ms per frame)
        const timeMod = deltaTime / 16.66;

        if (inMenu) {
            // Hover animation in Menu
            this.y = (CANVAS_HEIGHT / 2) + Math.sin(Date.now() / 200) * 10;
            this.rotation = 0;
            this.flapTimer = (this.flapTimer > 0) ? this.flapTimer - timeMod : 0;
            if (Math.random() < 0.05 && this.flapTimer <= 0) this.flapTimer = 15; // Random idle flaps
            return;
        }

        // Apply physics
        this.velocity += this.gravity * timeMod;
        if (this.velocity > this.terminalVelocity) {
            this.velocity = this.terminalVelocity;
        }
        
        this.y += this.velocity * timeMod;

        // Visual rotation interpolation
        if (this.velocity < 0) {
            // Jumping: point nose up by approx 25 deg (-0.4 rad)
            this.rotation = Math.max(this.rotation - 0.1 * timeMod, -0.4);
        } else {
            // Falling: dip nose down smoothly up to 90 deg (1.57 rad)
            this.rotation = Math.min(this.rotation + 0.05 * timeMod, 1.57);
        }

        // Animation bounds
        if (this.flapTimer > 0) {
            this.flapTimer -= timeMod;
        }

        // Ceiling/Floor constraints (handled in Game collision too, but baseline bounds here)
        if (this.y < 0) this.y = 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        // Body
        ctx.fillStyle = '#f1c40f'; // Yellow
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#333';
        ctx.stroke();

        // Eye
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(6, -6, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Pupil
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(8, -6, 2, 0, Math.PI * 2);
        ctx.fill();

        // Beak
        ctx.fillStyle = '#e67e22'; // Orange
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(20, 4);
        ctx.lineTo(10, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Wing (Animated)
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        
        // 3-frame sprite cycle based on flapTimer
        let wingOffset = 0;
        if (this.flapTimer > 10) wingOffset = -6;      // Flap up
        else if (this.flapTimer > 5) wingOffset = 0; // Middle
        else if (this.flapTimer > 0) wingOffset = 4;   // Flap down

        ctx.ellipse(-4, 2 + wingOffset, 8, 5, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Debug Hitbox
        // ctx.strokeStyle = 'red';
        // ctx.beginPath();
        // ctx.arc(0, 0, this.hitboxRadius, 0, Math.PI * 2);
        // ctx.stroke();

        ctx.restore();
    }
}
