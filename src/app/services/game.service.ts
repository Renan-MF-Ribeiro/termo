import { Injectable, inject, signal, computed } from '@angular/core';
import { WordService } from './word.service';
import { ConfigService } from './config.service';
import {
  GameState,
  MultiGameState,
  LetterState,
  KeyState,
  LetterStatus,
} from '../models/game.model';
import { forkJoin } from 'rxjs';

const STORAGE_KEY = 'termo_game_state';
const MAX_GUESSES = 6;

@Injectable({ providedIn: 'root' })
export class GameService {
  private readonly wordService = inject(WordService);
  private readonly configService = inject(ConfigService);

  private readonly _multiGameState = signal<MultiGameState>({
    games: [],
    currentGuess: '',
    date: new Date().toDateString(),
  });

  private readonly _cursorPosition = signal<number>(0);

  readonly multiGameState = this._multiGameState.asReadonly();
  readonly gameState = computed<GameState>(() => {
    const state = this._multiGameState();
    return state.games[0] || this.createEmptyGameState();
  });
  readonly cursorPosition = this._cursorPosition.asReadonly();
  readonly currentGuess = computed<string>(() => this._multiGameState().currentGuess);

  readonly boards = computed<LetterState[][][]>(() => {
    const state = this._multiGameState();
    return state.games.map((game) => this.buildBoard(game));
  });

  readonly board = computed<LetterState[][]>(() => {
    const boards = this.boards();
    return boards[0] || [];
  });

  readonly keyStates = computed<KeyState>(() => {
    const state = this._multiGameState();
    const keys: KeyState = {};

    // Combine key states from all games
    for (const game of state.games) {
      for (const guess of game.guesses) {
        const evaluated = this.evaluateGuess(guess, game.word);
        for (let i = 0; i < guess.length; i++) {
          const letter = guess[i];
          const newStatus = evaluated[i];
          const existing = keys[letter];
          if (!existing || this.statusPriority(newStatus) > this.statusPriority(existing)) {
            keys[letter] = newStatus;
          }
        }
      }
    }
    return keys;
  });

  readonly currentRowIndex = computed<number>(() => {
    const state = this.gameState();
    return state.guesses.length;
  });

  readonly allGamesCompleted = computed<boolean>(() => {
    const state = this._multiGameState();
    return state.games.every((game) => game.gameStatus !== 'playing');
  });

  private static readonly STATUS_PRIORITY: Record<LetterStatus, number> = {
    empty: 0,
    typed: 0,
    absent: 1,
    'reused-absent': 1,
    present: 2,
    correct: 3,
  };

  private statusPriority(s: LetterStatus): number {
    return GameService.STATUS_PRIORITY[s] ?? 0;
  }

  private getWordLength(): number {
    return this.configService.config().wordLength;
  }

  private createEmptyGameState(): GameState {
    return {
      word: '',
      guesses: [],
      gameStatus: 'playing',
      date: new Date().toDateString(),
    };
  }

  private buildBoard(game: GameState): LetterState[][] {
    const rows: LetterState[][] = [];
    const previousKeys: KeyState = {};
    const wordLength = this.getWordLength();
    const currentGuess = this._multiGameState().currentGuess;

    for (let i = 0; i < MAX_GUESSES; i++) {
      const row: LetterState[] = [];
      if (i < game.guesses.length) {
        const guess = game.guesses[i];
        const evaluated = this.evaluateGuessWithContext(guess, game.word, previousKeys);
        for (let j = 0; j < wordLength; j++) {
          row.push({ letter: guess[j] || '', status: evaluated[j] });
        }
        // Update previousKeys for next iteration
        for (let j = 0; j < guess.length; j++) {
          const letter = guess[j];
          const newStatus = evaluated[j];
          const existing = previousKeys[letter];
          if (!existing || this.statusPriority(newStatus) > this.statusPriority(existing)) {
            previousKeys[letter] = newStatus === 'reused-absent' ? 'absent' : newStatus;
          }
        }
      } else if (i === game.guesses.length && game.gameStatus === 'playing') {
        for (let j = 0; j < wordLength; j++) {
          const char = currentGuess[j] || '';
          const isLetter = char && char.trim() !== '';
          row.push({
            letter: isLetter ? char : '',
            status: isLetter ? 'typed' : 'empty',
          });
        }
      } else {
        for (let j = 0; j < wordLength; j++) {
          row.push({ letter: '', status: 'empty' });
        }
      }
      rows.push(row);
    }
    return rows;
  }

  private evaluateGuess(guess: string, word: string): LetterStatus[] {
    const wordLength = word.length;
    const result: LetterStatus[] = new Array(wordLength).fill('absent');
    const wordArr = word.split('');
    const guessArr = guess.split('');
    const wordUsed = new Array(wordLength).fill(false);
    const guessUsed = new Array(wordLength).fill(false);

    for (let i = 0; i < wordLength; i++) {
      if (guessArr[i] === wordArr[i]) {
        result[i] = 'correct';
        wordUsed[i] = true;
        guessUsed[i] = true;
      }
    }

    for (let i = 0; i < wordLength; i++) {
      if (guessUsed[i]) continue;
      for (let j = 0; j < wordLength; j++) {
        if (!wordUsed[j] && guessArr[i] === wordArr[j]) {
          result[i] = 'present';
          wordUsed[j] = true;
          break;
        }
      }
    }

    return result;
  }

  private evaluateGuessWithContext(
    guess: string,
    word: string,
    previousKeys: KeyState,
  ): LetterStatus[] {
    const result = this.evaluateGuess(guess, word);
    // Check if any absent letter was already known to be absent
    for (let i = 0; i < result.length; i++) {
      if (result[i] === 'absent') {
        const letter = guess[i];
        if (previousKeys[letter] === 'absent') {
          result[i] = 'reused-absent';
        }
      }
    }
    return result;
  }

  initGame(): void {
    const config = this.configService.config();
    const simultaneousGames = config.simultaneousGames;

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed: MultiGameState = JSON.parse(saved);
        if (
          parsed.date === new Date().toDateString() &&
          parsed.games &&
          parsed.games.length === simultaneousGames
        ) {
          // Clean whitespace from currentGuess when loading
          const cleanState = {
            ...parsed,
            currentGuess: (parsed.currentGuess || '').trimEnd(),
          };
          this._multiGameState.set(cleanState);
          // Set cursor position
          const guess = cleanState.currentGuess || '';
          this._cursorPosition.set(Math.min(guess.length, config.wordLength - 1));
          return;
        }
      } catch {
        /* ignore invalid saved state */
      }
    }
    this.startNewGame();
  }

  startNewGame(): void {
    const config = this.configService.config();
    const simultaneousGames = config.simultaneousGames;

    // Reset immediately to clear boards
    const emptyGames: GameState[] = Array.from({ length: simultaneousGames }, () =>
      this.createEmptyGameState(),
    );

    const emptyState: MultiGameState = {
      games: emptyGames,
      currentGuess: '',
      date: new Date().toDateString(),
    };
    this._multiGameState.set(emptyState);
    this._cursorPosition.set(0);

    // Fetch words asynchronously
    const wordRequests = Array.from({ length: simultaneousGames }, () =>
      this.wordService.getRandomWord(),
    );

    forkJoin(wordRequests).subscribe((words) => {
      const games: GameState[] = words.map((word) => ({
        word,
        guesses: [],
        gameStatus: 'playing' as const,
        date: new Date().toDateString(),
      }));

      const newState: MultiGameState = {
        games,
        currentGuess: '',
        date: new Date().toDateString(),
      };

      this._multiGameState.set(newState);
      this.saveState(newState);
    });
  }

  addLetter(letter: string): void {
    const multiState = this._multiGameState();
    // Check if any game is still playing
    const hasPlayingGame = multiState.games.some(
      (game) => game.gameStatus === 'playing' && game.word,
    );
    if (!hasPlayingGame) return;

    const wordLength = this.getWordLength();
    const position = this._cursorPosition();
    if (position >= wordLength) return;

    // Ensure currentGuess always has wordLength characters (use space for empty)
    const currentGuess = multiState.currentGuess.padEnd(wordLength, ' ');
    const guessArray = currentGuess.split('');

    // Place letter at cursor position
    guessArray[position] = letter.toLowerCase();

    // Move cursor to next position
    if (position < wordLength - 1) {
      this._cursorPosition.set(position + 1);
    }

    // Rebuild string maintaining wordLength characters
    const newGuess = guessArray.join('');

    this._multiGameState.set({ ...multiState, currentGuess: newGuess });
  }

  removeLetter(): void {
    const multiState = this._multiGameState();
    // Check if any game is still playing
    const hasPlayingGame = multiState.games.some(
      (game) => game.gameStatus === 'playing' && game.word,
    );
    if (!hasPlayingGame) return;

    const wordLength = this.getWordLength();
    const position = this._cursorPosition();

    // Ensure currentGuess always has wordLength characters (use space for empty)
    const currentGuess = multiState.currentGuess.padEnd(wordLength, ' ');
    const guessArray = currentGuess.split('');

    // Remove character at current cursor position (place space)
    guessArray[position] = ' ';

    // Keep cursor at the same position
    // (No need to move cursor back)

    // Rebuild string maintaining wordLength characters
    const newGuess = guessArray.join('');

    this._multiGameState.set({ ...multiState, currentGuess: newGuess });
  }

  setCursorPosition(position: number): void {
    const multiState = this._multiGameState();
    const hasPlayingGame = multiState.games.some(
      (game) => game.gameStatus === 'playing' && game.word,
    );
    if (!hasPlayingGame) return;

    const wordLength = this.getWordLength();
    // Allow clicking any of the wordLength cells
    const newPosition = Math.max(0, Math.min(position, wordLength - 1));
    this._cursorPosition.set(newPosition);
  }

  submitGuess(): { valid: boolean; message?: string } {
    const multiState = this._multiGameState();
    // Check if any game is still playing
    const hasPlayingGame = multiState.games.some(
      (game) => game.gameStatus === 'playing' && game.word,
    );
    if (!hasPlayingGame) return { valid: false };

    const wordLength = this.getWordLength();
    // Remove spaces and check if it has exactly wordLength characters
    const cleanGuess = multiState.currentGuess.trim().replaceAll(/\s/g, '');
    if (cleanGuess.length !== wordLength) {
      return { valid: false, message: 'Palavra incompleta!' };
    }

    // Apply the same guess to all games
    const updatedGames = multiState.games.map((game) => {
      // Skip games that are already finished
      if (game.gameStatus !== 'playing') {
        return game;
      }

      const newGuesses = [...game.guesses, cleanGuess];
      let gameStatus: GameState['gameStatus'] = 'playing';

      if (cleanGuess === game.word) {
        gameStatus = 'won';
      } else if (newGuesses.length >= MAX_GUESSES) {
        gameStatus = 'lost';
      }

      return {
        ...game,
        guesses: newGuesses,
        gameStatus,
      };
    });

    const newMultiState: MultiGameState = {
      ...multiState,
      games: updatedGames,
      currentGuess: '',
    };

    this._multiGameState.set(newMultiState);
    this._cursorPosition.set(0);
    this.saveState(newMultiState);
    return { valid: true };
  }

  private saveState(state: MultiGameState): void {
    // Remove trailing whitespace from currentGuess before saving
    const cleanState = {
      ...state,
      currentGuess: state.currentGuess.trimEnd(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanState));
  }
}
