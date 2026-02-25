export class ScoreManager {
    constructor() {
        this.currentScore = 0;
        this.bestScores = {
            easy: parseInt(localStorage.getItem('flappy_best_easy') || '0', 10),
            medium: parseInt(localStorage.getItem('flappy_best_medium') || '0', 10),
            hard: parseInt(localStorage.getItem('flappy_best_hard') || '0', 10)
        };
        this.isNewBest = false;
    }

    reset() {
        this.currentScore = 0;
        this.isNewBest = false;
    }

    incrementScore() {
        this.currentScore++;
    }

    checkBestScore(difficultyId) {
        if (this.currentScore > this.bestScores[difficultyId]) {
            this.bestScores[difficultyId] = this.currentScore;
            try {
                localStorage.setItem(`flappy_best_${difficultyId}`, this.currentScore.toString());
            } catch (e) {
                console.warn('LocalStorage not available');
            }
            this.isNewBest = true;
            return true;
        }
        return false;
    }

    getScore() {
        return this.currentScore;
    }

    getBestScore(difficultyId) {
        return this.bestScores[difficultyId];
    }
}
