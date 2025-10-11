// Québecle - TypeScript Type Definitions

// Core game types
export interface Region {
  id: string;
  name: string;
  coordinates: [number, number]; // [latitude, longitude]
  area: number;
  population: number;
  capital?: string;
  svgPath?: string;
  svgFile?: string;
  majorCities?: Array<{ name: string; population?: number; }>;
  features?: string[];
  industries?: string[];
}

export interface RegionsData {
  regions: Region[];
}

export interface GameGuess {
  region: Region;
  correct: boolean;
  timestamp: Date;
  feedback: Feedback;
}

export type Feedback = {
  guessedRegion: string;
  distance: number;
  direction: string;
  closeness: number; // Value between 0 and 1 indicating how close the guess is
};

export interface GameState {
  currentRegion: Region | null;
  guesses: GameGuess[];
  attempts: number;
  maxAttempts: number;
  gameComplete: boolean;
  won: boolean;
  startTime: Date | null;
  endTime: Date | null;
  date: string;
}

export interface GameStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  maxStreak: number;
  guessDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
  lastPlayed: string | null;
}

export interface CurrentGameData {
  date: string;
  regionId: string;
  guesses: Array<{
    regionId: string;
    distance: number;
    direction: string;
    timestamp: string;
  }>;
  attempts: number;
  completed: boolean;
  won: boolean;
  startTime: string;
  endTime?: string;
}

// UI Manager types
export interface UIElements {
  regionInput: HTMLInputElement | null;
  submitBtn: HTMLButtonElement | null;
  attemptsCount: HTMLElement | null;
  attemptsText: HTMLElement | null;
  guessesList: HTMLElement | null;
  autocompleteList: HTMLElement | null;
  regionSvgContainer: HTMLElement | null;
  gameEndButtons: HTMLElement | null;
  statsBtn: HTMLButtonElement | null;
  shareBtn: HTMLButtonElement | null;
  statsModal: HTMLElement | null;
  closeModalBtn: HTMLButtonElement | null;
  gamesPlayedStat: HTMLElement | null;
  winPercentageStat: HTMLElement | null;
  currentStreakStat: HTMLElement | null;
  maxStreakStat: HTMLElement | null;
}

// Storage Manager types
export interface StorageKeys {
  GAME_STATS: string;
  LAST_PLAYED: string;
  CURRENT_GAME: string;
}

export interface ExportData {
  stats: GameStats | null;
  currentGame: CurrentGameData | null;
  exportDate: string;
}

export interface StorageInfo {
  available: boolean;
  totalSize?: number;
  quebecleSize?: number;
  totalSizeFormatted?: string;
  quebeecleSizeFormatted?: string;
  error?: string;
}
