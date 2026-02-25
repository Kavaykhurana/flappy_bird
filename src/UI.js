export class UI {
    constructor(callbacks) {
        // Overlays
        this.screens = {
            menu: document.getElementById('screen-menu'),
            pause: document.getElementById('screen-pause'),
            gameover: document.getElementById('screen-gameover')
        };

        // HUD Elements
        this.hud = document.getElementById('hud');
        this.hudScore = document.getElementById('hud-score');
        this.hudDifficulty = document.getElementById('hud-difficulty');
        
        // Callbacks from Game.js
        this.callbacks = callbacks;

        // Bind DOM Events
        this.bindMenuButtons();
        this.bindPauseButtons();
        this.bindGameOverButtons();
    }

    bindMenuButtons() {
        document.getElementById('btn-easy').addEventListener('click', () => this.callbacks.onStart('easy'));
        document.getElementById('btn-medium').addEventListener('click', () => this.callbacks.onStart('medium'));
        document.getElementById('btn-hard').addEventListener('click', () => this.callbacks.onStart('hard'));
        
        const audioBtn = document.getElementById('btn-toggle-audio');
        if (audioBtn) {
            audioBtn.addEventListener('click', () => {
                const isMuted = this.callbacks.onToggleAudio();
                audioBtn.innerText = `Toggle Audio: ${isMuted ? 'OFF' : 'ON'}`;
            });
        }
    }

    bindPauseButtons() {
        const pauseHit = () => this.callbacks.onPauseToggle();
        const pauseBtn = document.getElementById('pause-btn');
        pauseBtn.addEventListener('mousedown', (e) => { e.stopPropagation(); pauseHit(); });
        pauseBtn.addEventListener('touchstart', (e) => { e.stopPropagation(); e.preventDefault(); pauseHit(); }, { passive: false });

        document.getElementById('btn-resume').addEventListener('click', () => this.callbacks.onPauseToggle());
        
        const btnRestart = document.getElementById('btn-restart');
        if (btnRestart) btnRestart.addEventListener('click', () => this.callbacks.onRestart());
        
        const btnQuit = document.getElementById('btn-quit');
        if (btnQuit) btnQuit.addEventListener('click', () => this.callbacks.onQuit());
    }

    bindGameOverButtons() {
        document.getElementById('btn-go-restart').addEventListener('click', () => this.callbacks.onRestart());
        document.getElementById('btn-go-menu').addEventListener('click', () => this.callbacks.onQuit());
    }

    showScreen(screenId) {
        // Hide all screens
        Object.values(this.screens).forEach(screen => {
            if (screen) screen.classList.remove('active');
        });

        // Show target
        if (screenId && this.screens[screenId]) {
            this.screens[screenId].classList.add('active');
        }
    }

    setHUDVisible(visible) {
        this.hud.style.display = visible ? 'flex' : 'none';
        if (visible) {
            // Force reset bump animation
            this.hudScore.classList.remove('bump');
        }
    }

    updateHUDScore(score) {
        this.hudScore.innerText = score.toString();
        // Trigger CSS animation reflow
        this.hudScore.classList.remove('bump');
        void this.hudScore.offsetWidth; 
        this.hudScore.classList.add('bump');
    }

    updateDifficultyBadge(diffObj) {
        if (!diffObj) return;
        this.hudDifficulty.innerText = diffObj.label;
        if (diffObj.id === 'easy') this.hudDifficulty.style.background = '#2ecc71';
        if (diffObj.id === 'medium') this.hudDifficulty.style.background = '#f39c12';
        if (diffObj.id === 'hard') this.hudDifficulty.style.background = '#e74c3c';
    }

    updateMenuBestScores(bestScores) {
        const easy = document.getElementById('menu-best-easy');
        const med = document.getElementById('menu-best-medium');
        const hard = document.getElementById('menu-best-hard');
        
        if (easy) easy.innerText = bestScores.easy;
        if (med) med.innerText = bestScores.medium;
        if (hard) hard.innerText = bestScores.hard;
    }

    showGameOver(score, bestScore, isNewBest) {
        document.getElementById('go-score').innerText = score;
        document.getElementById('go-best-score').innerText = bestScore;
        document.getElementById('go-new-best').style.display = isNewBest ? 'block' : 'none';
        this.showScreen('gameover');
    }
}
