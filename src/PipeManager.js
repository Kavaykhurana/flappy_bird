import { CANVAS_WIDTH, CANVAS_HEIGHT } from './DifficultyConfig.js';

export class PipeManager {
    constructor() {
        this.pipes = [];
        this.poolSize = 6;
        this.pipeWidth = 60;
        
        // Current config
        this.speed = 0;
        this.gapSize = 0;
        this.spawnInterval = 0; // ms
        this.oscillation = false;
        
        this.spawnTimer = 0;
        this.globalTime = 0; // Fixed time accumulator for oscillation

        // Initialize object pool
        for (let i = 0; i < this.poolSize; i++) {
            this.pipes.push({
                x: 0,
                y: 0,
                active: false,
                passed: false,
                baseY: 0, // original Y for oscillation origin
                oscillationOffset: Math.random() * Math.PI * 2 // random phase
            });
        }
    }

    setDifficultyParams(config) {
        this.speed = config.pipeSpeed;
        this.gapSize = config.gapSize;
        this.spawnInterval = config.spawnInterval;
        this.oscillation = config.pipeOscillation;
    }

    reset() {
        this.pipes.forEach(p => { p.active = false; });
        this.spawnTimer = 0;
        this.globalTime = 0;
    }

    spawnPipe() {
        // Find an inactive pipe
        const pipe = this.pipes.find(p => !p.active);
        if (pipe) {
            pipe.active = true;
            pipe.x = CANVAS_WIDTH;
            pipe.passed = false;
            
            // Random Y constraint: ground is 112px tall, top buffer 50px
            // gap is centered at Y.
            const minGapY = 50 + (this.gapSize / 2);
            const maxGapY = CANVAS_HEIGHT - 112 - (this.gapSize / 2) - 50;
            
            pipe.baseY = Math.random() * (maxGapY - minGapY) + minGapY;
            pipe.y = pipe.baseY;
        }
    }

    update(deltaTime, timeScale = 1) {
        if (timeScale === 0) return; // Paused/Dead
        
        this.globalTime += deltaTime;
        const timeMod = deltaTime / 16.66;
        
        this.spawnTimer += deltaTime;
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnPipe();
            this.spawnTimer -= this.spawnInterval;
        }

        this.pipes.forEach(pipe => {
            if (!pipe.active) return;

            // Move left
            pipe.x -= this.speed * timeScale * timeMod;

            // Optional hard mode oscillation (Vertical drift)
            if (this.oscillation) {
                // drift ±30px over ~3 seconds
                const drift = Math.sin((this.globalTime / 500) + pipe.oscillationOffset) * 30;
                pipe.y = pipe.baseY + drift;
            }

            // Deactivate off-screen
            if (pipe.x + this.pipeWidth < 0) {
                pipe.active = false;
            }
        });
    }

    // Returns true if score shouldn't be incremented (already passed) or increments score outside
    // Actually we just return the count of newly passed pipes
    checkScorePassing(birdX) {
        let scored = 0;
        this.pipes.forEach(pipe => {
            if (pipe.active && !pipe.passed) {
                // Passed center
                if (pipe.x + this.pipeWidth < birdX) {
                    pipe.passed = true;
                    scored++;
                }
            }
        });
        return scored;
    }

    checkCollision(bird) {
        if (bird.immunityFrames > 0) return false;

        // Floor collision
        if (bird.y + bird.hitboxRadius >= CANVAS_HEIGHT - 112) {
            return true;
        }
        
        // Ceiling collision (optional based on classic flappy, usually fatal)
        if (bird.y - bird.hitboxRadius <= 0) {
            return true;
        }

        // Pipe collision
        for (let i = 0; i < this.pipes.length; i++) {
            const pipe = this.pipes[i];
            if (!pipe.active) continue;

            // Top pipe rect
            const topPipeRect = {
                x: pipe.x,
                y: 0,
                width: this.pipeWidth,
                height: pipe.y - (this.gapSize / 2)
            };

            // Bottom pipe rect
            const bottomPipeRect = {
                x: pipe.x,
                y: pipe.y + (this.gapSize / 2),
                width: this.pipeWidth,
                height: CANVAS_HEIGHT - (pipe.y + (this.gapSize / 2))
            };

            if (this.circleRectCollide(bird, topPipeRect) || 
                this.circleRectCollide(bird, bottomPipeRect)) {
                return true;
            }
        }
        return false;
    }

    circleRectCollide(circle, rect) {
        // Find closest point on rect to circle center
        const testX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
        const testY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));

        const distX = circle.x - testX;
        const distY = circle.y - testY;
        const distance = Math.sqrt((distX * distX) + (distY * distY));

        return distance <= circle.hitboxRadius;
    }

    draw(ctx) {
        this.pipes.forEach(pipe => {
            if (!pipe.active) return;

            const topPipeHeight = pipe.y - (this.gapSize / 2);
            const bottomPipeTop = pipe.y + (this.gapSize / 2);
            const bottomPipeHeight = CANVAS_HEIGHT - bottomPipeTop;

            ctx.fillStyle = '#73bf2e'; // Pipe Green
            ctx.strokeStyle = '#558721'; // Dark border
            ctx.lineWidth = 3;

            // Draw Top Pipe
            ctx.fillRect(pipe.x, 0, this.pipeWidth, topPipeHeight);
            ctx.strokeRect(pipe.x, 0, this.pipeWidth, topPipeHeight);
            
            // Top Pipe Cap
            ctx.fillRect(pipe.x - 4, topPipeHeight - 20, this.pipeWidth + 8, 20);
            ctx.strokeRect(pipe.x - 4, topPipeHeight - 20, this.pipeWidth + 8, 20);

            // Draw Bottom Pipe
            ctx.fillRect(pipe.x, bottomPipeTop, this.pipeWidth, bottomPipeHeight);
            ctx.strokeRect(pipe.x, bottomPipeTop, this.pipeWidth, bottomPipeHeight);
            
            // Bottom Pipe Cap
            ctx.fillRect(pipe.x - 4, bottomPipeTop, this.pipeWidth + 8, 20);
            ctx.strokeRect(pipe.x - 4, bottomPipeTop, this.pipeWidth + 8, 20);
        });
    }
}
