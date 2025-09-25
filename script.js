document.addEventListener("DOMContentLoaded", () => {
  const COLS = 10;
  const ROWS = 20;
  const EMPTY = 'empty';

  let board = Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));
  let currentPiece = null;
  let currentPosition = { x: 0, y: 0 };

  // Определение фигур
  const SHAPES = [
    [[1, 1, 1, 1]], // I
    [[1, 0, 0], [1, 1, 1]], // J
    [[0, 0, 1], [1, 1, 1]], // L
    [[1, 1], [1, 1]],       // O
    [[0, 1, 1], [1, 1, 0]], // S
    [[1, 1, 0], [0, 1, 1]], // Z
    [[0, 1, 0], [1, 1, 1]]  // T
  ];

  // Инициализация игрового поля
  const gameBoard = document.getElementById('game-board');
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const cell = document.createElement('div');
      cell.classList.add('cell');
      cell.id = `${y}-${x}`;
      gameBoard.appendChild(cell);
    }
  }

  // Выбираем случайную фигуру
  function getRandomShape() {
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    return {
      shape,
      x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2),
      y: 0
    };
  }

  // Рисуем игровое поле
  function drawBoard() {
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const cell = document.getElementById(`${y}-${x}`);
        cell.className = 'cell';
        if (board[y][x] !== EMPTY) {
          cell.classList.add('filled');
        }
      }
    }

    // Рисуем текущую фигуру
    if (currentPiece) {
      for (let y = 0; y < currentPiece.shape.length; y++) {
        for (let x = 0; x < currentPiece.shape[y].length; x++) {
          if (currentPiece.shape[y][x]) {
            const boardY = currentPiece.y + y;
            const boardX = currentPiece.x + x;
            if (boardY >= 0 && boardY < ROWS && boardX >= 0 && boardX < COLS) {
              const cell = document.getElementById(`${boardY}-${boardX}`);
              cell.classList.add('filled');
            }
          }
        }
      }
    }
  }

  // Проверка столкновений
  function checkCollision(x, y, shape) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          const boardY = y + r;
          const boardX = x + c;

          if (
            boardX < 0 ||
            boardX >= COLS ||
            boardY >= ROWS ||
            (boardY >= 0 && board[boardY][boardX] !== EMPTY)
          ) {
            return true;
          }
        }
      }
    }
    return false;
  }

  // Перемещение фигуры
  function movePiece(dx, dy) {
    if (!currentPiece) return;

    const newX = currentPiece.x + dx;
    const newY = currentPiece.y + dy;

    if (!checkCollision(newX, newY, currentPiece.shape)) {
      currentPiece.x = newX;
      currentPiece.y = newY;
    } else if (dy > 0) {
      // При столкновении внизу — закрепляем фигуру
      lockPiece();
    }
  }

  // Вращение фигуры
  function rotatePiece() {
    if (!currentPiece) return;

    const newShape = [];
    for (let i = 0; i < currentPiece.shape[0].length; i++) {
      const newRow = [];
      for (let j = currentPiece.shape.length - 1; j >= 0; j--) {
        newRow.push(currentPiece.shape[j][i]);
      }
      newShape.push(newRow);
    }

    if (!checkCollision(currentPiece.x, currentPiece.y, newShape)) {
      currentPiece.shape = newShape;
    }
  }

  // Закрепление фигуры на поле
  function lockPiece() {
    for (let y = 0; y < currentPiece.shape.length; y++) {
      for (let x = 0; x < currentPiece.shape[y].length; x++) {
        if (currentPiece.shape[y][x]) {
          const boardY = currentPiece.y + y;
          const boardX = currentPiece.x + x;
          if (boardY >= 0) {
            board[boardY][boardX] = 'filled';
          }
        }
      }
    }

    clearLines();
    spawnNewPiece();
  }

  // Удаление заполненных линий
  function clearLines() {
    for (let y = ROWS - 1; y >= 0; y--) {
      if (board[y].every(cell => cell !== EMPTY)) {
        board.splice(y, 1);
        board.unshift(Array(COLS).fill(EMPTY));
      }
    }
  }

  // Создание новой фигуры
  function spawnNewPiece() {
    currentPiece = getRandomShape();
    if (checkCollision(currentPiece.x, currentPiece.y, currentPiece.shape)) {
      alert('Игра окончена!');
      resetGame();
    }
  }

  function resetGame() {
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));
    currentPiece = null;
    spawnNewPiece();
  }

  // Управление
  document.addEventListener('keydown', e => {
    switch (e.key) {
      case 'ArrowLeft': movePiece(-1, 0); break;
      case 'ArrowRight': movePiece(1, 0); break;
      case 'ArrowDown': movePiece(0, 1); break;
      case 'ArrowUp': rotatePiece(); break;
    }
  });

  // Игровой цикл
  function gameLoop() {
    movePiece(0, 1);
    drawBoard();
    setTimeout(gameLoop, 500); // 500 мс — скорость падения
  }

  // Запуск игры
  resetGame();
  gameLoop();
});