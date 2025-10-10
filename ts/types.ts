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
  distance: number;
  direction: string;
  timestamp: Date;
  isCorrect: boolean;
}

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

// Manager interface types
export interface GameManagerType {
  gameState: GameState;
  init(): Promise<void>;
  startGame(): void;
  initializeNewGame(): void;
  restoreGame(savedGame: CurrentGameData): void;
  makeGuess(region: Region): void;
  generateFeedback(guessedRegion: Region, isCorrect: boolean): any;
  endGame(won: boolean): void;
  getGameState(): GameState;
  isSameDay(date1: Date, date2: Date): boolean;
  resetGame(): void;
  getStats(): GameStats | null;
  exportData(): any;
  getTimeUntilNextGame(): { hours: number; minutes: number; seconds: number; ms: number };
  checkNewDay(): void;
  showInitializationError(error: Error): void;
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

export interface StorageManagerType {
  KEYS: StorageKeys;
  init(): void;
  getDefaultStats(): GameStats;
  getStats(): GameStats | null;
  saveStats(stats: GameStats): void;
  updateStats(won: boolean, attempts: number): void;
  getWinPercentage(): number;
  getCurrentGame(): CurrentGameData | null;
  saveCurrentGame(gameData: CurrentGameData): void;
  clearCurrentGame(): void;
  hasPlayedToday(): boolean;
  getLastPlayedDate(): Date | null;
  exportData(): ExportData;
  importData(data: ExportData): boolean;
  clearAllData(): void;
  isStorageAvailable(): boolean;
  getStorageInfo(): StorageInfo;
  formatBytes(bytes: number): string;
}

export interface RegionUtilsType {
  ensureRegionsLoaded(): Promise<void>;
  getAllRegionNames(): string[];
  findRegionByName(name: string): Region | null;
  getRegionById(id: string): Region | null;
  calculateDistance(region1: Region, region2: Region): number;
  getDirection(region1: Region, region2: Region): string;
  comparePopulation(region1: Region, region2: Region): string;
  getDailyRegion(date?: Date): Region;
  normalizeString(str: string): string;
  toRadians(degrees: number): number;
  getDirectionArrow(direction: string): string;
}

export interface UIManagerType {
  elements: UIElements;
  init(): Promise<void>;
  cacheElements(): void;
  bindEvents(): void;
  setupAutocomplete(): Promise<void>;
  updateAttemptsDisplay(): void;
  showGuess(guess: GameGuess): void;
  showGameEnd(won: boolean, region: Region): void;
  showStats(): void;
  hideStats(): void;
  updateStatsDisplay(stats: GameStats): void;
  generateShareText(won: boolean, attempts: number, guesses: GameGuess[]): string;
  shareResult(): void;
  loadRegionSvg(regionId: string): Promise<void>;
  showError(message: string): void;
}
