import { GameState } from '../game/constants';
import { Game } from '../game/Game';
import { HighScore, getSettings } from '../utils/storage';

export class Menu {
  private container: HTMLElement;
  private game: Game;
  private currentScreen: 'main' | 'highscores' | 'settings' | 'howto' = 'main';
  private selectedIndex: number = 0;
  private startLevel: number = 1;
  
  constructor(container: HTMLElement, game: Game) {
    this.container = container;
    this.game = game;
    this.startLevel = getSettings().startLevel;
    this.setupKeyboardNavigation();
  }

  setStartLevel(level: number): void {
    this.startLevel = level;
  }

  private setupKeyboardNavigation(): void {
    window.addEventListener('keydown', (e) => {
      if (this.game.state !== GameState.MENU && this.game.state !== GameState.GAME_OVER) return;
      
      switch (e.code) {
        case 'ArrowUp':
        case 'KeyW':
          this.selectedIndex = Math.max(0, this.selectedIndex - 1);
          this.render();
          break;
        case 'ArrowDown':
        case 'KeyS':
          this.selectedIndex++;
          this.render();
          break;
        case 'Enter':
        case 'Space':
          this.selectOption();
          break;
        case 'Escape':
          if (this.currentScreen !== 'main') {
            this.currentScreen = 'main';
            this.selectedIndex = 0;
            this.render();
          }
          break;
      }
    });
  }

  private selectOption(): void {
    if (this.currentScreen === 'main') {
      switch (this.selectedIndex) {
        case 0:
          this.hide();
          this.game.start(this.startLevel);
          break;
        case 1:
          this.currentScreen = 'highscores';
          this.selectedIndex = 0;
          this.render();
          break;
        case 2:
          this.currentScreen = 'settings';
          this.selectedIndex = 0;
          this.render();
          break;
        case 3:
          this.currentScreen = 'howto';
          this.selectedIndex = 0;
          this.render();
          break;
      }
    } else {
      this.currentScreen = 'main';
      this.selectedIndex = 0;
      this.render();
    }
  }

  show(): void {
    this.container.classList.remove('hidden');
    this.currentScreen = 'main';
    this.selectedIndex = 0;
    this.render();
  }

  hide(): void {
    this.container.classList.add('hidden');
  }

  showGameOver(): void {
    this.container.classList.remove('hidden');
    this.renderGameOver();
  }

  private render(): void {
    switch (this.currentScreen) {
      case 'main':
        this.renderMainMenu();
        break;
      case 'highscores':
        this.renderHighScores();
        break;
      case 'settings':
        this.renderSettings();
        break;
      case 'howto':
        this.renderHowToPlay();
        break;
    }
  }

  private renderMainMenu(): void {
    const options = ['START GAME', 'HIGH SCORES', 'SETTINGS', 'HOW TO PLAY'];
    this.selectedIndex = Math.min(this.selectedIndex, options.length - 1);

    this.container.innerHTML = `
      <div class="menu-content">
        <div class="title-container">
          <h1 class="game-title">
            <span class="title-t">T</span><span class="title-e">E</span><span class="title-t2">T</span><span class="title-r">R</span><span class="title-i">I</span><span class="title-s">S</span>
          </h1>
          <p class="subtitle">WEB EDITION</p>
        </div>
        
        <nav class="menu-options">
          ${options.map((opt, i) => `
            <button class="menu-option ${i === this.selectedIndex ? 'selected' : ''}" data-index="${i}">
              ${i === this.selectedIndex ? '▶ ' : '  '}${opt}
            </button>
          `).join('')}
        </nav>
        
        <p class="menu-hint">Use ↑↓ to navigate, ENTER to select</p>
      </div>
    `;

    this.container.querySelectorAll('.menu-option').forEach((btn, i) => {
      btn.addEventListener('click', () => {
        this.selectedIndex = i;
        this.selectOption();
      });
    });
  }

  private renderHighScores(): void {
    const scores = this.game.getHighScores();

    this.container.innerHTML = `
      <div class="menu-content">
        <h2 class="screen-title">HIGH SCORES</h2>
        
        <div class="highscore-list">
          ${scores.length === 0 ? '<p class="no-scores">No scores yet!</p>' : ''}
          ${scores.slice(0, 10).map((score: HighScore, i: number) => `
            <div class="highscore-entry">
              <span class="rank">${i + 1}.</span>
              <span class="name">${score.name}</span>
              <span class="score">${score.score.toLocaleString()}</span>
              <span class="level">LV${score.level}</span>
            </div>
          `).join('')}
        </div>
        
        <button class="back-button">← BACK</button>
      </div>
    `;

    this.container.querySelector('.back-button')?.addEventListener('click', () => {
      this.currentScreen = 'main';
      this.selectedIndex = 0;
      this.render();
    });
  }

  private renderSettings(): void {
    const settings = getSettings();
    
    this.container.innerHTML = `
      <div class="menu-content">
        <h2 class="screen-title">SETTINGS</h2>
        
        <div class="settings-list">
          <div class="setting-item">
            <label>Music Volume</label>
            <input type="range" min="0" max="100" value="${Math.round(settings.musicVolume * 100)}" class="setting-slider" id="musicVolume">
          </div>
          <div class="setting-item">
            <label>Sound Effects</label>
            <input type="range" min="0" max="100" value="${Math.round(settings.sfxVolume * 100)}" class="setting-slider" id="sfxVolume">
          </div>
          <div class="setting-item">
            <label>Starting Level</label>
            <input type="range" min="1" max="20" value="${settings.startLevel}" class="setting-slider" id="startLevel">
            <span class="setting-value" id="startLevelValue">${settings.startLevel}</span>
          </div>
          <div class="setting-item">
            <label>Ghost Piece</label>
            <input type="checkbox" ${settings.ghostOpacity > 0 ? 'checked' : ''} class="setting-checkbox" id="ghostPiece">
          </div>
          <div class="setting-item">
            <label>Screen Shake</label>
            <input type="checkbox" ${settings.screenShake ? 'checked' : ''} class="setting-checkbox" id="screenShake">
          </div>
        </div>
        
        <button class="back-button">← BACK</button>
      </div>
    `;

    // Setup event listeners
    const startLevel = this.container.querySelector('#startLevel') as HTMLInputElement;
    const startLevelValue = this.container.querySelector('#startLevelValue');
    startLevel?.addEventListener('input', () => {
      if (startLevelValue) startLevelValue.textContent = startLevel.value;
    });

    this.container.querySelector('.back-button')?.addEventListener('click', () => {
      this.currentScreen = 'main';
      this.selectedIndex = 0;
      this.render();
    });
  }

  private renderHowToPlay(): void {
    this.container.innerHTML = `
      <div class="menu-content">
        <h2 class="screen-title">HOW TO PLAY</h2>
        
        <div class="controls-list">
          <div class="control-item">
            <span class="keys">← →</span>
            <span class="action">Move piece</span>
          </div>
          <div class="control-item">
            <span class="keys">↓</span>
            <span class="action">Soft drop</span>
          </div>
          <div class="control-item">
            <span class="keys">SPACE</span>
            <span class="action">Hard drop</span>
          </div>
          <div class="control-item">
            <span class="keys">↑ / X</span>
            <span class="action">Rotate clockwise</span>
          </div>
          <div class="control-item">
            <span class="keys">Z / CTRL</span>
            <span class="action">Rotate counter-clockwise</span>
          </div>
          <div class="control-item">
            <span class="keys">C / SHIFT</span>
            <span class="action">Hold piece</span>
          </div>
          <div class="control-item">
            <span class="keys">ESC / P</span>
            <span class="action">Pause</span>
          </div>
        </div>
        
        <div class="scoring-info">
          <h3>SCORING</h3>
          <p>Single: 100 × Level</p>
          <p>Double: 300 × Level</p>
          <p>Triple: 500 × Level</p>
          <p>Tetris: 800 × Level</p>
        </div>
        
        <button class="back-button">← BACK</button>
      </div>
    `;

    this.container.querySelector('.back-button')?.addEventListener('click', () => {
      this.currentScreen = 'main';
      this.selectedIndex = 0;
      this.render();
    });
  }

  private renderGameOver(): void {
    const stats = this.game.scoreManager.getStats();

    this.container.innerHTML = `
      <div class="menu-content game-over">
        <h2 class="game-over-title">GAME OVER</h2>
        
        <div class="final-stats">
          <div class="stat-row">
            <span class="stat-label">SCORE</span>
            <span class="stat-value">${stats.score.toLocaleString()}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">LEVEL</span>
            <span class="stat-value">${stats.level}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">LINES</span>
            <span class="stat-value">${stats.lines}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">TIME</span>
            <span class="stat-value">${this.game.scoreManager.formatTime()}</span>
          </div>
        </div>
        
        <div class="detailed-stats">
          <p>Singles: ${stats.singles} | Doubles: ${stats.doubles}</p>
          <p>Triples: ${stats.triples} | Tetrises: ${stats.tetrises}</p>
          <p>Max Combo: ${stats.maxCombo}</p>
        </div>
        
        <div class="game-over-options">
          <button class="menu-option selected" id="playAgain">▶ PLAY AGAIN</button>
          <button class="menu-option" id="mainMenu">  MAIN MENU</button>
        </div>
        
        <p class="menu-hint">Press R to restart or ESC for menu</p>
      </div>
    `;

    this.container.querySelector('#playAgain')?.addEventListener('click', () => {
      this.hide();
      this.game.start(this.startLevel);
    });

    this.container.querySelector('#mainMenu')?.addEventListener('click', () => {
      this.game.state = GameState.MENU;
      this.show();
    });
  }
}
