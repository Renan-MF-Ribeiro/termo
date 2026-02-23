export type LetterStatus = 'empty' | 'typed' | 'correct' | 'present' | 'absent';

export interface LetterState {
  letter: string;
  status: LetterStatus;
}

export interface GameState {
  word: string;
  guesses: string[];
  currentGuess: string;
  gameStatus: 'playing' | 'won' | 'lost';
  date: string;
}

export interface KeyState {
  [key: string]: LetterStatus;
}
