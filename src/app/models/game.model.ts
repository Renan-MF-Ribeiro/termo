export type LetterStatus = 'empty' | 'typed' | 'correct' | 'present' | 'absent' | 'reused-absent';

export interface LetterState {
  letter: string;
  status: LetterStatus;
}

export interface GameState {
  word: string;
  guesses: string[];
  gameStatus: 'playing' | 'won' | 'lost';
  date: string;
}

export interface MultiGameState {
  games: GameState[];
  currentGuess: string; // Shared across all games
  date: string;
}

export interface KeyState {
  [key: string]: LetterStatus;
}
