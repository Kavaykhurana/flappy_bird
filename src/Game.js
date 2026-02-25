import { Bird } from './Bird.js';
import { PipeManager } from './PipeManager.js';
import { Renderer } from './Renderer.js';
import { InputHandler } from './InputHandler.js';
import { UI } from './UI.js';
import { ScoreManager } from './ScoreManager.js';
import { AudioManager } from './AudioManager.js';
import { DIFFICULTIES } from './DifficultyConfig.js';

class Game {
    constructor() {
        this.state = 'MENU'; // MENU, PLAYING, PAUSED, GAME_OVER
        this.lastTime = performance.now();
        this.difficulty = DIFFICULTIES.easy;
        
        // Instantiate Systems
        this.renderer = new Renderer('game-canvas');
        this.input = new InputHandler();
        this.scoreManager = new ScoreManager();
        this.audioManager = new AudioManager();
        
        this.bird = new Bird();
        this.pipes = new PipeManager();

        // UI callbacks mapping
        this.ui = new UI({
            onStart: (diffId) => this.startGame(diffId),
            onPauseToggle: () => this.togglePause(),
            onRestart: () => this.restartGame(),
            onQuit: () => this.quitToMenu(),
            onToggleAudio: () => {
                this.audioManager.toggleMute();
                return this.audioManager.isMuted;
            }
        });

        this.init();
    }

    init() {
        // Sync Initial UI state
        this.ui.updateMenuBestScores(this.scoreManager.bestScores);
        this.ui.showScreen('menu');
        this.ui.setHUDVisible(false);

        // Pause on tab unfocus
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.state === 'PLAYING') {
                this.togglePause();
            }
        });

        // Start Loop
        requestAnimationFrame((t) => this.loop(t));
    }

    startGame(difficultyId) {
        this.audioManager.init(); // Requires user gesture
        this.difficulty = DIFFICULTIES[difficultyId];
        
        this.bird.setDifficultyParams(this.difficulty);
        this.pipes.setDifficultyParams(this.difficulty);
        
        this.resetWorld();
        
        this.state = 'PLAYING';
        this.ui.showScreen(null);
        this.ui.setHUDVisible(true);
        this.ui.updateDifficultyBadge(this.difficulty);
        this.ui.updateHUDScore(0);
        
        // Initial jump
        this.bird.flap();
        this.audioManager.playFlap();
        this.input.reset(); // clear any buffered inputs
    }

    resetWorld() {
        this.bird.reset();
        this.pipes.reset();
        this.scoreManager.reset();
    }

    restartGame() {
        this.resetWorld();
        this.state = 'PLAYING';
        this.ui.showScreen(null);
        this.ui.setHUDVisible(true);
        this.ui.updateHUDScore(0);
        
        this.bird.flap();
        this.audioManager.playFlap();
        this.input.reset();
    }

    togglePause() {
        if (this.state === 'PLAYING') {
            this.state = 'PAUSED';
            this.ui.showScreen('pause');
            this.input.reset();
        } else if (this.state === 'PAUSED') {
            this.state = 'PLAYING';
            this.ui.showScreen(null);
            this.input.reset();
            this.lastTime = performance.now(); // Prevent huge delta jump
        }
    }

    quitToMenu() {
        this.state = 'MENU';
        this.ui.updateMenuBestScores(this.scoreManager.bestScores);
        this.ui.showScreen('menu');
        this.ui.setHUDVisible(false);
    }

    die() {
        this.state = 'GAME_OVER';
        this.audioManager.playHit();
        setTimeout(() => this.audioManager.playGameOver(), 400); // Sequence sounds

        const isNewBest = this.scoreManager.checkBestScore(this.difficulty.id);
        this.ui.showGameOver(
            this.scoreManager.getScore(), 
            this.scoreManager.getBestScore(this.difficulty.id), 
            isNewBest
        );
        this.ui.setHUDVisible(false);
    }

    loop(timestamp) {
        let deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        // Cap delta time to prevent physics clipping on lag spikes or tab switches
        if (deltaTime > 100) deltaTime = 16.66;

        this.update(deltaTime);
        this.draw(deltaTime);

        requestAnimationFrame((t) => this.loop(t));
    }

    update(deltaTime) {
        const flapped = this.input.pollFlap();

        switch (this.state) {
            case 'MENU':
                // Only visual update for hovering bird
                this.bird.update(deltaTime, true);
                // We ignore flaps in menu, except maybe just visual random flaps done internally
                break;
                
            case 'PLAYING':
                if (flapped) {
                    this.bird.flap();
                    this.audioManager.playFlap();
                }

                this.bird.update(deltaTime, false);
                this.pipes.update(deltaTime, 1);

                // Check Score
                const scoreGained = this.pipes.checkScorePassing(this.bird.x);
                if (scoreGained > 0) {
                    for(let i=0; i<scoreGained; i++) {
                        this.scoreManager.incrementScore();
                    }
                    this.ui.updateHUDScore(this.scoreManager.getScore());
                    this.audioManager.playScore();
                }

                // Check Collisions
                if (this.pipes.checkCollision(this.bird)) {
                    this.bird.isAlive = false;
                    this.die();
                }
                break;

            case 'PAUSED':
                // No entity updates
                break;

            case 'GAME_OVER':
                // Bird falls to ground
                if (this.bird.y + this.bird.hitboxRadius < this.renderer.canvas.height - this.renderer.groundHeight) {
                    this.bird.update(deltaTime, false); 
                }
                break;
        }
    }

    draw(deltaTime) {
        const speedScale = (this.state === 'PLAYING') ? Math.max(1, this.difficulty.pipeSpeed / 2.5) : 0;
        
        // 1. Background Layers
        this.renderer.drawBackground(deltaTime, speedScale);
        
        // 2. Game Entities
        // In MENU, just draw the bird (with some visual offset or centering if desired)
        if (this.state === 'MENU') {
            const ctx = this.renderer.ctx;
            ctx.save();
            ctx.translate(this.bird.x, this.bird.y);
            this.bird.x = this.renderer.canvas.width / 2; // Center horizontally in menu
            this.bird.draw(ctx);
            // reset for game
            this.bird.x = this.renderer.canvas.width * 0.25; 
            ctx.restore();
        } else {
            this.pipes.draw(this.renderer.ctx);
            
            // 3. Ground (draw over pipes)
            this.renderer.drawGround(deltaTime, speedScale);
            
            // 4. Bird
            this.bird.draw(this.renderer.ctx);
        }
    }
}

// Bootstrap
window.onload = () => {
    new Game();
};
