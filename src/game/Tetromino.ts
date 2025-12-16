import { TetrominoType, RotationState, TETROMINO_SHAPES, JLSTZ_KICKS, I_KICKS, PIECE_COLORS, BOARD_CONFIG } from './constants';
import { Board } from './Board';

export interface Position {
  x: number;
  y: number;
}

export class Tetromino {
  type: TetrominoType;
  position: Position;
  rotation: RotationState;
  shape: number[][];

  constructor(type: TetrominoType) {
    this.type = type;
    this.position = { ...BOARD_CONFIG.SPAWN_POSITION };
    this.rotation = RotationState.SPAWN;
    this.shape = this.getShape();

    // Center I and O pieces
    if (type === TetrominoType.I || type === TetrominoType.O) {
      this.position.x = type === TetrominoType.O ? 4 : 3;
    }
  }

  getShape(): number[][] {
    return TETROMINO_SHAPES[this.type][this.rotation];
  }

  getColor() {
    return PIECE_COLORS[this.type];
  }

  clone(): Tetromino {
    const clone = new Tetromino(this.type);
    clone.position = { ...this.position };
    clone.rotation = this.rotation;
    clone.shape = this.getShape();
    return clone;
  }

  getCells(): Position[] {
    const cells: Position[] = [];
    const shape = this.getShape();
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          cells.push({
            x: this.position.x + col,
            y: this.position.y + row,
          });
        }
      }
    }
    return cells;
  }

  rotate(direction: 1 | -1, board: Board): boolean {
    const oldRotation = this.rotation;
    const newRotation = ((this.rotation + direction + 4) % 4) as RotationState;
    
    const kickKey = `${oldRotation}->${newRotation}`;
    const kicks = this.type === TetrominoType.I ? I_KICKS[kickKey] : JLSTZ_KICKS[kickKey];

    if (!kicks) return false;

    for (const [kickX, kickY] of kicks) {
      const testPiece = this.clone();
      testPiece.rotation = newRotation;
      testPiece.shape = TETROMINO_SHAPES[this.type][newRotation];
      testPiece.position.x += kickX;
      testPiece.position.y -= kickY; // Y is inverted in Tetris

      if (!board.checkCollision(testPiece)) {
        this.rotation = newRotation;
        this.shape = testPiece.shape;
        this.position.x = testPiece.position.x;
        this.position.y = testPiece.position.y;
        return true;
      }
    }

    return false;
  }

  move(dx: number, dy: number, board: Board): boolean {
    const testPiece = this.clone();
    testPiece.position.x += dx;
    testPiece.position.y += dy;

    if (!board.checkCollision(testPiece)) {
      this.position.x = testPiece.position.x;
      this.position.y = testPiece.position.y;
      return true;
    }

    return false;
  }

  getGhostPosition(board: Board): Position {
    let ghostY = this.position.y;
    const testPiece = this.clone();

    while (!board.checkCollision(testPiece)) {
      ghostY = testPiece.position.y;
      testPiece.position.y++;
    }

    return { x: this.position.x, y: ghostY };
  }
}
