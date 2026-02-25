// Base Canvas resolution
export const CANVAS_WIDTH = 432;
export const CANVAS_HEIGHT = 768;

// Target frames per second
export const TARGET_FPS = 60;
export const TARGET_FRAME_MS = 1000 / TARGET_FPS;

// Standard configurations for difficulties.
// Values correspond to 1 unit of movement per physics tick (1/60th second)
export const DIFFICULTIES = {
  easy: {
    id: "easy",
    label: "Easy",
    pipeSpeed: 2.2,
    gapSize: 200,
    gravity: 0.35,
    jumpForce: -6.5,
    spawnInterval: 1700, // ms
    pipeOscillation: false,
  },
  medium: {
    id: "medium",
    label: "Medium",
    pipeSpeed: 3.2,
    gapSize: 155,
    gravity: 0.5,
    jumpForce: -7.5,
    spawnInterval: 1300,
    pipeOscillation: false,
  },
  hard: {
    id: "hard",
    label: "Hard",
    pipeSpeed: 4.5,
    gapSize: 125,
    gravity: 0.65,
    jumpForce: -8.5,
    spawnInterval: 1000,
    pipeOscillation: true,
  },
};
