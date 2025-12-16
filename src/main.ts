import './styles/main.css';
import { Game } from './game/Game';
import { Menu } from './ui/Menu';
import { HUD } from './ui/HUD';
import { GameState } from './game/constants';
import { getSettings, saveSettings, GameSettings } from './utils/storage';

class TetrisApp {
  private game: Game;
  private menu: Menu;
  private hud: HUD;
  private settings: GameSettings;

  constructor() {
    // Load saved settings
    this.settings = getSettings();
    
    // Create app structure
    const app = document.getElementById('app')!;
    app.innerHTML = `
      <canvas id="gameCanvas"></canvas>
      <div id="menuContainer" class="menu-container"></div>
      <div id="hudContainer" class="hud-container"></div>
    `;

    const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
    const menuContainer = document.getElementById('menuContainer')!;
    const hudContainer = document.getElementById('hudContainer')!;

    // Initialize game components
    this.game = new Game(canvas);
    this.menu = new Menu(menuContainer, this.game);
    this.hud = new HUD(hudContainer);

    // Apply saved settings
    this.applySettings();

    // Set up game state callbacks
    this.game.onStateChange = this.handleStateChange.bind(this);
    
    // Setup settings event listeners
    this.setupSettingsListeners(menuContainer);
    
    // Show initial menu
    this.menu.show();

    // Handle visibility change (pause when tab is hidden)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.game.state === GameState.PLAYING) {
        this.game.togglePause();
      }
    });

    // Prevent context menu on canvas
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    // Render initial background
    this.renderBackground();

    console.log('🎮 Tetris Web Edition loaded!');
    console.log('Controls: ←→ Move | ↓ Soft Drop | Space Hard Drop | ↑/X Rotate CW | Z Rotate CCW | C Hold | ESC Pause');
  }

  private applySettings(): void {
    this.game.audioManager.setSfxVolume(this.settings.sfxVolume);
    this.game.audioManager.setMusicVolume(this.settings.musicVolume);
    this.game.renderer.setTheme(this.settings.theme);
    this.game.setScreenShakeEnabled(this.settings.screenShake);
    this.game.setGhostEnabled(this.settings.ghostOpacity > 0);
  }

  private setupSettingsListeners(menuContainer: HTMLElement): void {
    // Listen for settings changes using event delegation
    menuContainer.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement;
      if (!target) return;

      switch (target.id) {
        case 'startLevel':
          this.settings.startLevel = parseInt(target.value);
          const valueDisplay = document.getElementById('startLevelValue');
          if (valueDisplay) valueDisplay.textContent = target.value;
          saveSettings({ startLevel: this.settings.startLevel });
          // Update menu's cached start level
          this.menu.setStartLevel(this.settings.startLevel);
          break;
        case 'sfxVolume':
          this.settings.sfxVolume = parseInt(target.value) / 100;
          this.game.audioManager.setSfxVolume(this.settings.sfxVolume);
          saveSettings({ sfxVolume: this.settings.sfxVolume });
          // Play a test sound
          this.game.audioManager.play('move');
          break;
        case 'musicVolume':
          this.settings.musicVolume = parseInt(target.value) / 100;
          this.game.audioManager.setMusicVolume(this.settings.musicVolume);
          saveSettings({ musicVolume: this.settings.musicVolume });
          break;
        case 'ghostPiece':
          this.settings.ghostOpacity = target.checked ? 0.3 : 0;
          this.game.setGhostEnabled(target.checked);
          saveSettings({ ghostOpacity: this.settings.ghostOpacity });
          break;
        case 'screenShake':
          this.settings.screenShake = target.checked;
          this.game.setScreenShakeEnabled(target.checked);
          saveSettings({ screenShake: this.settings.screenShake });
          break;
      }
    });
  }

  private handleStateChange(state: GameState): void {
    switch (state) {
      case GameState.PLAYING:
        this.menu.hide();
        this.hud.hidePause();
        break;
      case GameState.PAUSED:
        const stats = this.game.scoreManager.getStats();
        this.hud.showPause(stats.score, stats.level, stats.lines);
        break;
      case GameState.GAME_OVER:
        this.menu.showGameOver();
        break;
      case GameState.MENU:
        this.menu.show();
        this.renderBackground();
        break;
    }
  }

  private renderBackground(): void {
    // Render the empty board as background for the menu
    this.game.renderer.clear();
    this.game.renderer.drawGrid();
  }
}

// Start the app when DOM is ready
let appInitialized = false;

function initApp() {
  if (appInitialized) return;
  appInitialized = true;
  new TetrisApp();
}

document.addEventListener('DOMContentLoaded', initApp);

// Also handle immediate execution if DOM is already loaded
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  initApp();
}
