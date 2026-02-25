import { CANVAS_WIDTH, CANVAS_HEIGHT } from './DifficultyConfig.js';

export class Renderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        // Optimize context for games with solid backgrounds
        this.ctx = this.canvas.getContext('2d', { alpha: false }); 
        
        // Background elements state
        this.groundOffset = 0;
        this.groundHeight = 112;

        this.cloudOffset1 = 0;
        this.cloudOffset2 = 0;
    }

    clear() {
        // Sky gradient
        const gradient = this.ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
        gradient.addColorStop(0, '#4ec0ca');
        gradient.addColorStop(1, '#81e6cc');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    drawParallax(deltaTime, speedScale) {
        // Update positions based on delta time to keep them consistent across frame rates
        // Normalize against 60fps (approx 16.66ms per frame)
        const timeMod = deltaTime / 16.66;
        
        this.cloudOffset1 = (this.cloudOffset1 + 0.5 * speedScale * timeMod) % CANVAS_WIDTH;
        this.cloudOffset2 = (this.cloudOffset2 + 1.0 * speedScale * timeMod) % CANVAS_WIDTH;

        // Draw cloud layer 1 (Back)
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        this.drawCloud(this.cloudOffset1, 150, 80, 40);
        this.drawCloud(this.cloudOffset1 - CANVAS_WIDTH, 150, 80, 40);
        this.drawCloud(this.cloudOffset1 + 200, 100, 100, 50);
        this.drawCloud(this.cloudOffset1 + 200 - CANVAS_WIDTH, 100, 100, 50);

        // Draw cloud layer 2 (Front)
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        this.drawCloud(this.cloudOffset2 + 50, 300, 120, 60);
        this.drawCloud(this.cloudOffset2 + 50 - CANVAS_WIDTH, 300, 120, 60);
        this.drawCloud(this.cloudOffset2 + 250, 220, 90, 45);
        this.drawCloud(this.cloudOffset2 + 250 - CANVAS_WIDTH, 220, 90, 45);
    }
    
    drawCloud(x, y, w, h) {
        // Simple shape for a cloud
        this.ctx.beginPath();
        this.ctx.arc(CANVAS_WIDTH - x, y + h / 2, h / 2, 0, Math.PI * 2);
        this.ctx.arc(CANVAS_WIDTH - x + w, y + h / 2, h / 2, 0, Math.PI * 2);
        this.ctx.arc(CANVAS_WIDTH - x + w / 2, y + h / 4, h / 1.5, 0, Math.PI * 2);
        this.ctx.rect(CANVAS_WIDTH - x, y, w, h);
        this.ctx.fill();
    }

    drawGround(deltaTime, speedScale) {
        // Stripe width is 24px
        const timeMod = deltaTime / 16.66;
        this.groundOffset = (this.groundOffset + 3.0 * speedScale * timeMod) % 24;
        
        const y = CANVAS_HEIGHT - this.groundHeight;
        
        // Base ground
        this.ctx.fillStyle = '#ded895'; 
        this.ctx.fillRect(0, y, CANVAS_WIDTH, this.groundHeight);
        
        // Top dark line
        this.ctx.fillStyle = '#558721';
        this.ctx.fillRect(0, y, CANVAS_WIDTH, 4);
        
        // Grass top
        this.ctx.fillStyle = '#73bf2e';
        this.ctx.fillRect(0, y + 4, CANVAS_WIDTH, 20);
        
        // Grass highlight
        this.ctx.fillStyle = '#9ce659';
        this.ctx.fillRect(0, y + 4, CANVAS_WIDTH, 4);

        // Diagonal stripes for speed effect
        this.ctx.fillStyle = '#558721';
        for (let i = -24; i < CANVAS_WIDTH + 24; i += 24) {
            this.ctx.beginPath();
            this.ctx.moveTo(i - this.groundOffset + 12, y + 4);
            this.ctx.lineTo(i - this.groundOffset + 24, y + 4);
            this.ctx.lineTo(i - this.groundOffset + 12, y + 24);
            this.ctx.lineTo(i - this.groundOffset, y + 24);
            this.ctx.fill();
        }

        // Bottom border of grass
        this.ctx.fillStyle = '#d68e49';
        this.ctx.fillRect(0, y + 24, CANVAS_WIDTH, 4);
    }

    drawBackground(deltaTime, speedScale) {
        // Clear canvas and draw sky + clouds
        this.clear();
        this.drawParallax(deltaTime, speedScale);
    }
}
