import { Injectable, inject, signal, computed } from '@angular/core';
import { WordService } from './word.service';
import { GameState, LetterState, KeyState, LetterStatus } from '../models/game.model';

const STORAGE_KEY = 'termo_game_state';
const WORD_LENGTH = 5;
const MAX_GUESSES = 6;

@Injectable({ providedIn: 'root' })
export class GameService {
  private wordService = inject(WordService);

  private _gameState = signal<GameState>({
    word: '',
    guesses: [],
    currentGuess: '',
    gameStatus: 'playing',
    date: new Date().toDateString()
  });

  readonly gameState = this._gameState.asReadonly();

  readonly board = computed<LetterState[][]>(() => {
    const state = this._gameState();
    const rows: LetterState[][] = [];

    for (let i = 0; i < MAX_GUESSES; i++) {
      const row: LetterState[] = [];
      if (i < state.guesses.length) {
        const guess = state.guesses[i];
        const evaluated = this.evaluateGuess(guess, state.word);
        for (let j = 0; j < WORD_LENGTH; j++) {
          row.push({ letter: guess[j] || '', status: evaluated[j] });
        }
      } else if (i === state.guesses.length && state.gameStatus === 'playing') {
        for (let j = 0; j < WORD_LENGTH; j++) {
          row.push({
            letter: state.currentGuess[j] || '',
            status: state.currentGuess[j] ? 'typed' : 'empty'
          });
        }
      } else {
        for (let j = 0; j < WORD_LENGTH; j++) {
          row.push({ letter: '', status: 'empty' });
        }
      }
      rows.push(row);
    }
    return rows;
  });

  readonly keyStates = computed<KeyState>(() => {
    const state = this._gameState();
    const keys: KeyState = {};
    for (const guess of state.guesses) {
      const evaluated = this.evaluateGuess(guess, state.word);
      for (let i = 0; i < guess.length; i++) {
        const letter = guess[i];
        const newStatus = evaluated[i];
        const existing = keys[letter];
        if (!existing || this.statusPriority(newStatus) > this.statusPriority(existing)) {
          keys[letter] = newStatus;
        }
      }
    }
    return keys;
  });

  private static readonly STATUS_PRIORITY: Record<LetterStatus, number> = {
    empty: 0, typed: 0, absent: 1, present: 2, correct: 3
  };

  private statusPriority(s: LetterStatus): number {
    return GameService.STATUS_PRIORITY[s] ?? 0;
  }

  private evaluateGuess(guess: string, word: string): LetterStatus[] {
    const result: LetterStatus[] = Array(WORD_LENGTH).fill('absent');
    const wordArr = word.split('');
    const guessArr = guess.split('');
    const wordUsed = Array(WORD_LENGTH).fill(false);
    const guessUsed = Array(WORD_LENGTH).fill(false);

    for (let i = 0; i < WORD_LENGTH; i++) {
      if (guessArr[i] === wordArr[i]) {
        result[i] = 'correct';
        wordUsed[i] = true;
        guessUsed[i] = true;
      }
    }

    for (let i = 0; i < WORD_LENGTH; i++) {
      if (guessUsed[i]) continue;
      for (let j = 0; j < WORD_LENGTH; j++) {
        if (!wordUsed[j] && guessArr[i] === wordArr[j]) {
          result[i] = 'present';
          wordUsed[j] = true;
          break;
        }
      }
    }

    return result;
  }

  initGame(): void {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed: GameState = JSON.parse(saved);
        if (parsed.date === new Date().toDateString() && parsed.word) {
          this._gameState.set(parsed);
          return;
        }
      } catch { /* ignore invalid saved state */ }
    }
    this.startNewGame();
  }

  startNewGame(): void {
    this.wordService.getRandomWord().subscribe(word => {
      const state: GameState = {
        word,
        guesses: [],
        currentGuess: '',
        gameStatus: 'playing',
        date: new Date().toDateString()
      };
      this._gameState.set(state);
      this.saveState(state);
    });
  }

  addLetter(letter: string): void {
    const state = this._gameState();
    if (state.gameStatus !== 'playing') return;
    if (state.currentGuess.length >= WORD_LENGTH) return;
    const newState = { ...state, currentGuess: state.currentGuess + letter.toLowerCase() };
    this._gameState.set(newState);
  }

  removeLetter(): void {
    const state = this._gameState();
    if (state.gameStatus !== 'playing') return;
    if (!state.currentGuess.length) return;
    const newState = { ...state, currentGuess: state.currentGuess.slice(0, -1) };
    this._gameState.set(newState);
  }

  submitGuess(): { valid: boolean; message?: string } {
    const state = this._gameState();
    if (state.gameStatus !== 'playing') return { valid: false };
    if (state.currentGuess.length !== WORD_LENGTH) {
      return { valid: false, message: 'Palavra incompleta!' };
    }

    const newGuesses = [...state.guesses, state.currentGuess];
    let gameStatus: GameState['gameStatus'] = 'playing';

    if (state.currentGuess === state.word) {
      gameStatus = 'won';
    } else if (newGuesses.length >= MAX_GUESSES) {
      gameStatus = 'lost';
    }

    const newState: GameState = {
      ...state,
      guesses: newGuesses,
      currentGuess: '',
      gameStatus
    };

    this._gameState.set(newState);
    this.saveState(newState);
    return { valid: true };
  }

  private saveState(state: GameState): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}
