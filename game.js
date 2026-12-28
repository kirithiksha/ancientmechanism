const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const PALETTE = {
  voidBg: "#121117",
  stoneDark: "#1f1d26",
  stoneMid: "#2c2936",
  stoneLight: "#3c3849",
  stoneTrim: "#524c63",
  gold: "#d8b467",
  goldDim: "#8c723d",
  tealGlow: "#4fd1c5",
  amberGlow: "#f6ad55",
  lockedRed: "#c55a5a",
  textPrimary: "#f2ead7",
  textMuted: "#a89f8d",
  hudBg: "rgba(18, 17, 23, 0.82)",
};

const CHAMBER = {
  x: 140,
  y: 96,
  width: 1000,
  height: 528,
  wallThickness: 28,
};

const state = {
  chamberName: "Chamber I: The Sunlit Vestibule",
  mechanisms: [
    {
      id: "pressure_plate",
      label: "Stone Pressure Plate",
      type: "plate",
      x: 360,
      y: 360,
      radius: 34,
      activated: false,
      hovered: false,
    },
    {
      id: "gear_pedestal",
      label: "Bronze Gear Pedestal",
      type: "pedestal",
      x: 640,
      y: 230,
      radius: 36,
      activated: false,
      hovered: false,
    },
    {
      id: "rune_lever",
      label: "Ancient Rune Lever",
      type: "lever",
      x: 920,
      y: 360,
      radius: 34,
      activated: false,
      hovered: false,
    },
  ],
  pathways: [
    {
      id: "north_gate",
      label: "Sanctum Gate",
      side: "top",
      x: 560,
      y: CHAMBER.y,
      width: 160,
      height: CHAMBER.wallThickness,
      locked: true,
    },
    {
      id: "east_passage",
      label: "East Corridor",
      side: "right",
      x: CHAMBER.x + CHAMBER.width - CHAMBER.wallThickness,
      y: 300,
      width: CHAMBER.wallThickness,
      height: 120,
      locked: true,
    },
  ],
  time: 0,
};

let lastTime = 0;

function update(dt) {
  state.time += dt;
}

function render() {
  // Outer void background
  ctx.fillStyle = PALETTE.voidBg;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  renderEnvironment();
  renderPathways();
  renderMechanisms();
  renderHUD();
}

function renderEnvironment() {
  const { x, y, width, height, wallThickness } = CHAMBER;

  // Outer stone wall shadow
  ctx.fillStyle = "#0b0a0f";
  ctx.fillRect(x - 6, y - 6, width + 12, height + 12);

  // Chamber walls
  ctx.fillStyle = PALETTE.stoneLight;
  ctx.fillRect(x, y, width, height);

  // Inner floor area
  const floorX = x + wallThickness;
  const floorY = y + wallThickness;
  const floorW = width - wallThickness * 2;
  const floorH = height - wallThickness * 2;

  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(floorX, floorY, floorW, floorH);

  // Subtle carved stone floor grid
  const tileSize = 64;
  ctx.strokeStyle = "rgba(82, 76, 99, 0.22)";
  ctx.lineWidth = 1;

  for (let gx = floorX + tileSize; gx < floorX + floorW; gx += tileSize) {
    ctx.beginPath();
    ctx.moveTo(gx, floorY);
    ctx.lineTo(gx, floorY + floorH);
    ctx.stroke();
  }
  for (let gy = floorY + tileSize; gy < floorY + floorH; gy += tileSize) {
    ctx.beginPath();
    ctx.moveTo(floorX, gy);
    ctx.lineTo(floorX + floorW, gy);
    ctx.stroke();
  }

  // Central ancient medallion / dais
  const cx = GAME_WIDTH / 2;
  const cy = GAME_HEIGHT / 2 + 12;

  ctx.strokeStyle = PALETTE.goldDim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 88, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(216, 180, 103, 0.25)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 64, 0, Math.PI * 2);
  ctx.stroke();

  // Corner pillars
  const pillarSize = 36;
  const corners = [
    [floorX, floorY],
    [floorX + floorW - pillarSize, floorY],
    [floorX, floorY + floorH - pillarSize],
    [floorX + floorW - pillarSize, floorY + floorH - pillarSize],
  ];

  for (const [px, py] of corners) {
    ctx.fillStyle = PALETTE.stoneMid;
    ctx.fillRect(px, py, pillarSize, pillarSize);
    ctx.strokeStyle = PALETTE.stoneTrim;
    ctx.lineWidth = 2;
    ctx.strokeRect(px, py, pillarSize, pillarSize);
  }

  // Wall inner border
  ctx.strokeStyle = PALETTE.stoneTrim;
  ctx.lineWidth = 2;
  ctx.strokeRect(floorX, floorY, floorW, floorH);
}

function renderPathways() {
  for (const gate of state.pathways) {
    const isHorizontal = gate.side === "top" || gate.side === "bottom";

    // Gate frame
    ctx.fillStyle = gate.locked ? "#2a1f24" : "#1d2e2b";
    ctx.fillRect(gate.x, gate.y, gate.width, gate.height);

    ctx.strokeStyle = gate.locked ? PALETTE.lockedRed : PALETTE.tealGlow;
    ctx.lineWidth = 2;
    ctx.strokeRect(gate.x, gate.y, gate.width, gate.height);

    // Lock bars
    ctx.strokeStyle = gate.locked ? "rgba(197, 90, 90, 0.7)" : "rgba(79, 209, 197, 0.5)";
    ctx.lineWidth = 2;
    if (isHorizontal) {
      for (let bx = gate.x + 24; bx < gate.x + gate.width; bx += 28) {
        ctx.beginPath();
        ctx.moveTo(bx, gate.y + 4);
        ctx.lineTo(bx, gate.y + gate.height - 4);
        ctx.stroke();
      }
    } else {
      for (let by = gate.y + 20; by < gate.y + gate.height; by += 26) {
        ctx.beginPath();
        ctx.moveTo(gate.x + 4, by);
        ctx.lineTo(gate.x + gate.width - 4, by);
        ctx.stroke();
      }
    }

    // Pathway label
    ctx.fillStyle = gate.locked ? PALETTE.lockedRed : PALETTE.tealGlow;
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (isHorizontal) {
      ctx.fillText(
        `${gate.label} (${gate.locked ? "LOCKED" : "OPEN"})`,
        gate.x + gate.width / 2,
        gate.y - 12
      );
    } else {
      ctx.save();
      ctx.translate(gate.x + gate.width + 16, gate.y + gate.height / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(`${gate.label} (${gate.locked ? "LOCKED" : "OPEN"})`, 0, 0);
      ctx.restore();
    }
  }
}

function renderMechanisms() {
  const pulse = 0.5 + 0.5 * Math.sin(state.time * 3);

  for (const mech of state.mechanisms) {
    const activeColor = mech.activated ? PALETTE.tealGlow : PALETTE.amberGlow;

    // Subtle interaction aura
    ctx.beginPath();
    ctx.arc(mech.x, mech.y, mech.radius + 8 + pulse * 3, 0, Math.PI * 2);
    ctx.strokeStyle = mech.activated
      ? "rgba(79, 209, 197, 0.35)"
      : "rgba(246, 173, 85, 0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Base stone socket
    ctx.fillStyle = PALETTE.stoneMid;
    ctx.beginPath();
    ctx.arc(mech.x, mech.y, mech.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = activeColor;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Inner symbol by mechanism type
    ctx.strokeStyle = activeColor;
    ctx.lineWidth = 2;
    if (mech.type === "plate") {
      ctx.strokeRect(mech.x - 14, mech.y - 14, 28, 28);
    } else if (mech.type === "pedestal") {
      ctx.beginPath();
      ctx.arc(mech.x, mech.y, 12, 0, Math.PI * 2);
      ctx.stroke();
    } else if (mech.type === "lever") {
      ctx.beginPath();
      ctx.moveTo(mech.x - 12, mech.y + 10);
      ctx.lineTo(mech.x + 12, mech.y - 10);
      ctx.stroke();
    }

    // Label below mechanism
    ctx.fillStyle = PALETTE.textPrimary;
    ctx.font = "500 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(mech.label, mech.x, mech.y + mech.radius + 14);
  }
}

function renderHUD() {
  const activatedCount = state.mechanisms.filter((m) => m.activated).length;
  const totalCount = state.mechanisms.length;

  // Top-left: Chamber title
  drawHudPanel(24, 18, 360, 48);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = "600 16px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(state.chamberName, 40, 42);

  // Top-right: Mechanism progress
  drawHudPanel(GAME_WIDTH - 264, 18, 240, 48);
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = "500 13px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("MECHANISMS", GAME_WIDTH - 248, 42);

  ctx.fillStyle = activatedCount === totalCount ? PALETTE.tealGlow : PALETTE.textPrimary;
  ctx.font = "700 16px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`${activatedCount} / ${totalCount}`, GAME_WIDTH - 40, 42);

  // Bottom bar: Objective & controls hint
  drawHudPanel(24, GAME_HEIGHT - 60, GAME_WIDTH - 48, 42);
  ctx.fillStyle = PALETTE.textPrimary;
  ctx.font = "500 14px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("Objective: Activate all ancient mechanisms to unseal the Sanctum Gate.", 42, GAME_HEIGHT - 39);

  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = "500 13px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("WASD / Arrows: Move   •   E / Click: Interact", GAME_WIDTH - 42, GAME_HEIGHT - 39);
}

function drawHudPanel(x, y, w, h) {
  ctx.fillStyle = PALETTE.hudBg;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.stoneTrim;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
}

function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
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
