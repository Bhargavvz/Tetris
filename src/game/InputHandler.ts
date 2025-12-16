import { DAS_CONFIG, DEFAULT_KEY_BINDINGS } from './constants';

type InputAction = 
  | 'moveLeft' 
  | 'moveRight' 
  | 'softDrop' 
  | 'hardDrop' 
  | 'rotateCW' 
  | 'rotateCCW' 
  | 'hold' 
  | 'pause' 
  | 'restart';

interface KeyState {
  pressed: boolean;
  timestamp: number;
}

export class InputHandler {
  private keyStates: Map<string, KeyState> = new Map();
  private actionCallbacks: Map<InputAction, () => void> = new Map();
  private repeatCallbacks: Map<InputAction, () => void> = new Map();
  private keyBindings: Record<InputAction, string[]>;
  
  private dasTimer: Map<InputAction, number> = new Map();
  private arrTimer: Map<InputAction, number> = new Map();
  
  private enabled: boolean = true;
  private touchStartX: number = 0;
  private touchStartY: number = 0;

  constructor() {
    this.keyBindings = DEFAULT_KEY_BINDINGS as Record<InputAction, string[]>;
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
    window.addEventListener('keyup', this.handleKeyUp.bind(this));
    window.addEventListener('blur', this.handleBlur.bind(this));
    
    // Touch events for mobile
    window.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
    window.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
    window.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });
  }

  private handleKeyDown(event: KeyboardEvent): void {
    if (!this.enabled) return;
    
    const key = event.code;
    
    // Prevent default for game keys
    const action = this.getActionForKey(key);
    if (action) {
      event.preventDefault();
      
      if (!this.keyStates.get(key)?.pressed) {
        this.keyStates.set(key, { pressed: true, timestamp: performance.now() });
        this.dasTimer.set(action, 0);
        this.arrTimer.set(action, 0);
        
        // Trigger immediate action
        this.actionCallbacks.get(action)?.();
      }
    }
  }

  private handleKeyUp(event: KeyboardEvent): void {
    const key = event.code;
    this.keyStates.set(key, { pressed: false, timestamp: 0 });
    
    const action = this.getActionForKey(key);
    if (action) {
      this.dasTimer.delete(action);
      this.arrTimer.delete(action);
    }
  }

  private handleBlur(): void {
    // Release all keys when window loses focus
    this.keyStates.clear();
    this.dasTimer.clear();
    this.arrTimer.clear();
  }

  private handleTouchStart(event: TouchEvent): void {
    if (!this.enabled) return;
    const touch = event.touches[0];
    this.touchStartX = touch.clientX;
    this.touchStartY = touch.clientY;
  }

  private handleTouchMove(event: TouchEvent): void {
    if (!this.enabled) return;
    event.preventDefault();
  }

  private handleTouchEnd(event: TouchEvent): void {
    if (!this.enabled) return;
    
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - this.touchStartX;
    const deltaY = touch.clientY - this.touchStartY;
    const threshold = 30;

    if (Math.abs(deltaX) < threshold && Math.abs(deltaY) < threshold) {
      // Tap - rotate
      this.actionCallbacks.get('rotateCW')?.();
    } else if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal swipe
      if (deltaX > threshold) {
        this.actionCallbacks.get('moveRight')?.();
      } else if (deltaX < -threshold) {
        this.actionCallbacks.get('moveLeft')?.();
      }
    } else {
      // Vertical swipe
      if (deltaY > threshold) {
        this.actionCallbacks.get('softDrop')?.();
      } else if (deltaY < -threshold) {
        this.actionCallbacks.get('hardDrop')?.();
      }
    }
  }

  private getActionForKey(key: string): InputAction | null {
    for (const [action, keys] of Object.entries(this.keyBindings)) {
      if (keys.includes(key)) {
        return action as InputAction;
      }
    }
    return null;
  }

  onAction(action: InputAction, callback: () => void): void {
    this.actionCallbacks.set(action, callback);
  }

  onRepeat(action: InputAction, callback: () => void): void {
    this.repeatCallbacks.set(action, callback);
  }

  update(deltaTime: number): void {
    if (!this.enabled) return;

    // Handle DAS/ARR for movement keys
    const repeatActions: InputAction[] = ['moveLeft', 'moveRight', 'softDrop'];

    for (const action of repeatActions) {
      const keys = this.keyBindings[action];
      const isPressed = keys.some(key => this.keyStates.get(key)?.pressed);

      if (isPressed) {
        let dasTime = this.dasTimer.get(action) ?? 0;
        let arrTime = this.arrTimer.get(action) ?? 0;

        dasTime += deltaTime;
        this.dasTimer.set(action, dasTime);

        if (dasTime >= DAS_CONFIG.DELAY_MS) {
          arrTime += deltaTime;
          
          if (arrTime >= DAS_CONFIG.ARR_MS) {
            this.repeatCallbacks.get(action)?.() ?? this.actionCallbacks.get(action)?.();
            this.arrTimer.set(action, arrTime - DAS_CONFIG.ARR_MS);
          } else {
            this.arrTimer.set(action, arrTime);
          }
        }
      }
    }
  }

  isKeyPressed(action: InputAction): boolean {
    const keys = this.keyBindings[action];
    return keys.some(key => this.keyStates.get(key)?.pressed);
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.keyStates.clear();
      this.dasTimer.clear();
      this.arrTimer.clear();
    }
  }

  destroy(): void {
    window.removeEventListener('keydown', this.handleKeyDown.bind(this));
    window.removeEventListener('keyup', this.handleKeyUp.bind(this));
    window.removeEventListener('blur', this.handleBlur.bind(this));
  }
}
