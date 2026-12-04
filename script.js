
const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const nextCtx = document.getElementById("next").getContext("2d");
const scoreEl = document.getElementById("score");
const statusEl = document.getElementById("status");
const SIZE = 30, COLS = 10, ROWS = 20;

const colors = [
  null, "#00e5ff", "#ffe066", "#c084fc",
  "#4ade80", "#fb7185", "#60a5fa", "#fb923c"
];

const shapes = [
  [],
  [[1,1,1,1]],
  [[2,2],[2,2]],
  [[0,3,0],[3,3,3]],
  [[0,4,4],[4,4,0]],
  [[5,5,0],[0,5,5]],
  [[6,0,0],[6,6,6]],
  [[0,0,7],[7,7,7]]
];

let board, piece, nextPiece, score, running = false;
let lastTime = 0, dropCounter = 0, animationId = null;

function emptyBoard() {
  return Array.from({length: ROWS}, () => Array(COLS).fill(0));
}

function randomPiece() {
  const id = 1 + Math.floor(Math.random() * 7);
  return {
    matrix: shapes[id].map(row => [...row]),
    x: 3, y: 0
  };
}

function drawCell(context, x, y, value, size = SIZE) {
  if (!value) return;
  context.fillStyle = colors[value];
  context.fillRect(x * size, y * size, size, size);
  context.strokeStyle = "#ffffff55";
  context.strokeRect(x * size, y * size, size, size);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#080d1e";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  board.forEach((row, y) =>
    row.forEach((value, x) => drawCell(ctx, x, y, value))
  );

  if (piece) piece.matrix.forEach((row, y) =>
    row.forEach((value, x) =>
      drawCell(ctx, piece.x + x, piece.y + y, value))
  );

  nextCtx.clearRect(0, 0, 120, 120);
  if (nextPiece) nextPiece.matrix.forEach((row, y) =>
    row.forEach((value, x) => drawCell(nextCtx, x + 1, y + 1, value, 24))
  );
}

function collision(p = piece) {
  return p.matrix.some((row, y) => row.some((value, x) => {
    if (!value) return false;
    const px = p.x + x, py = p.y + y;
    return px < 0 || px >= COLS || py >= ROWS ||
      (py >= 0 && board[py][px] !== 0);
  }));
}

function merge() {
  piece.matrix.forEach((row, y) =>
    row.forEach((value, x) => {
      if (value) board[piece.y + y][piece.x + x] = value;
    })
  );
}

function clearLines() {
  let lines = 0;
  for (let y = ROWS - 1; y >= 0; y--) {
    if (board[y].every(v => v !== 0)) {
      board.splice(y, 1);
      board.unshift(Array(COLS).fill(0));
      lines++;
      y++;
    }
  }
  score += [0, 100, 300, 500, 800][lines];
  scoreEl.textContent = score;
}

function spawn() {
  piece = nextPiece || randomPiece();
  piece.x = Math.floor((COLS - piece.matrix[0].length) / 2);
  piece.y = 0;
  nextPiece = randomPiece();

  if (collision()) {
    running = false;
    statusEl.textContent = "게임 오버! 다시 시작해 보세요.";
  }
}

function drop() {
  piece.y++;
  if (collision()) {
    piece.y--;
    merge();
    clearLines();
    spawn();
  }
  dropCounter = 0;
}

function move(dx) {
  piece.x += dx;
  if (collision()) piece.x -= dx;
}

function rotate() {
  const old = piece.matrix;
  const rotated = old[0].map((_, i) =>
    old.map(row => row[i]).reverse()
  );
  const oldX = piece.x;
  piece.matrix = rotated;

  for (const offset of [0, -1, 1, -2, 2]) {
    piece.x = oldX + offset;
    if (!collision()) return;
  }
  piece.matrix = old;
  piece.x = oldX;
}

function update(time = 0) {
  if (!running) return;
  dropCounter += Math.min(time - lastTime, 1000);
  lastTime = time;

  if (dropCounter > 650) drop();
  draw();
  animationId = requestAnimationFrame(update);
}

function startGame() {
  if (animationId !== null) cancelAnimationFrame(animationId);
  board = emptyBoard();
  piece = null;
  nextPiece = randomPiece();
  score = 0;
  scoreEl.textContent = "0";
  running = true;
  lastTime = 0;
  dropCounter = 0;
  statusEl.textContent = "게임 진행 중!";
  spawn();
  animationId = requestAnimationFrame(update);
}

document.getElementById("start").onclick = startGame;
document.getElementById("restart").onclick = startGame;

document.addEventListener("keydown", e => {
  if (!running) return;
  if (["ArrowLeft", "ArrowRight", "ArrowUp",
       "ArrowDown", "Space"].includes(e.code)) e.preventDefault();

  if (e.code === "ArrowLeft") move(-1);
  if (e.code === "ArrowRight") move(1);
  if (e.code === "ArrowUp") rotate();
  if (e.code === "ArrowDown") drop();
  if (e.code === "Space") {
    while (running && !collision({...piece, y: piece.y + 1})) {
      piece.y++;
    }
    drop();
  }
  draw();
});

board = emptyBoard();
draw();
