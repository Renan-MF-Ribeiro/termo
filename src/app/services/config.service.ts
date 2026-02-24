import { Injectable, signal } from '@angular/core';

export interface GameConfig {
  simultaneousGames: number; // 1-4
  difficulty: number; // 1-5 (1=Easy, 5=Hard)
  wordLength: number; // Length of words
}

const DEFAULT_CONFIG: GameConfig = {
  simultaneousGames: 1,
  difficulty: 3,
  wordLength: 5,
};

const STORAGE_KEY = 'termo_config';

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private readonly _config = signal<GameConfig>(this.loadConfig());

  readonly config = this._config.asReadonly();

  /**
   * Loads configuration from localStorage
   */
  private loadConfig(): GameConfig {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          simultaneousGames: this.validateRange(
            parsed.simultaneousGames,
            1,
            4,
            DEFAULT_CONFIG.simultaneousGames,
          ),
          difficulty: this.validateRange(parsed.difficulty, 1, 5, DEFAULT_CONFIG.difficulty),
          wordLength: this.validateRange(parsed.wordLength, 3, 7, DEFAULT_CONFIG.wordLength),
        };
      }
    } catch (error) {
      console.error('Error loading config:', error);
    }
    return { ...DEFAULT_CONFIG };
  }

  /**
   * Validates that a value is within a range
   */
  private validateRange(value: number, min: number, max: number, defaultValue: number): number {
    if (typeof value === 'number' && value >= min && value <= max) {
      return value;
    }
    return defaultValue;
  }

  /**
   * Saves configuration to localStorage
   */
  saveConfig(config: GameConfig): void {
    const validated: GameConfig = {
      simultaneousGames: this.validateRange(
        config.simultaneousGames,
        1,
        4,
        DEFAULT_CONFIG.simultaneousGames,
      ),
      difficulty: this.validateRange(config.difficulty, 1, 5, DEFAULT_CONFIG.difficulty),
      wordLength: this.validateRange(config.wordLength, 3, 7, DEFAULT_CONFIG.wordLength),
    };

    this._config.set(validated);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(validated));
    } catch (error) {
      console.error('Error saving config:', error);
    }
  }

  /**
   * Resets configuration to defaults
   */
  resetConfig(): void {
    this.saveConfig({ ...DEFAULT_CONFIG });
  }
}
