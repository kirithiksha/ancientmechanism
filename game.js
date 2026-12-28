const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let lastTime = 0;

/**
 * Update game state.
 * @param {number} dt - Time elapsed since the last frame, in seconds.
 */
function update(dt) {
  // Gameplay logic will go here.
}

/**
 * Render the current frame to the canvas.
 */
function render() {
  ctx.fillStyle = "#1c1b22";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  ctx.fillStyle = "#e6d8b5";
  ctx.font = "600 42px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Ancient Mechanisms", GAME_WIDTH / 2, GAME_HEIGHT / 2);
}

/**
 * Main game loop driven by requestAnimationFrame.
 * @param {number} timestamp
 */
function gameLoop(timestamp) {
  const dt = (timestamp - lastTime) / 1000;
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

function init() {
  lastTime = performance.now();
  requestAnimationFrame(gameLoop);
}

init();
