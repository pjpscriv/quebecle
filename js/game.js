// Québecle - Main Game Logic

const GameManager = {
  // Game state
  gameState: {
    currentRegion: null,
    guesses: [],
    attempts: 0,
    maxAttempts: 5,
    gameComplete: false,
    won: false,
    startTime: null,
    endTime: null
  },
  
  /**
  * Initialize the game
  */
  init: async function() {
    console.log('🎮 Initializing Québecle...');
    
    try {
      // Initialize regions data first
      if (typeof initializeRegions !== 'undefined') {
        await initializeRegions();
      }
      
      // Initialize other managers
      if (typeof StorageManager !== 'undefined') {
        StorageManager.init();
      }
      
      if (typeof UIManager !== 'undefined') {
        await UIManager.init();
      }
      
      // Start or restore game
      this.startGame();
      
      console.log('✅ Game initialized successfully!');
    } catch (error) {
      console.error('❌ Failed to initialize game:', error);
      this.showInitializationError(error);
    }
  },
  
  // Start a new game or restore existing one
  startGame: function() {
    const savedGame = StorageManager.getCurrentGame();
    const today = new Date();
    
    if (savedGame && this.isSameDay(new Date(savedGame.date), today)) {
      console.log('📥 Restoring saved game...');
      this.restoreGame(savedGame);
    } else {
      console.log('🆕 Starting new game...');
      this.initializeNewGame();
    }
  },

  // Initialize a new game
  initializeNewGame: function() {
    const todayRegion = RegionUtils.getDailyRegion();
    
    this.gameState = {
      currentRegion: todayRegion,
      guesses: [],
      attempts: 0,
      maxAttempts: 5,
      gameComplete: false,
      won: false,
      startTime: new Date(),
      endTime: null,
      date: new Date().toISOString()
    };
    
    // Load region SVG
    UIManager.loadRegionSVG(todayRegion.svgFile);
    
    // Update UI
    UIManager.updateAttemptsDisplay(this.gameState.maxAttempts);
    UIManager.clearGuesses();
    UIManager.enableInput();
    UIManager.hideGameEndButtons();
    
    // Save initial game state
    StorageManager.saveCurrentGame(this.gameState);
    
    console.log(`🎯 Today's region: ${todayRegion.name}`);
  },

  /** Restore a saved game
   *  @param {Object} savedGame - Saved game state
   */
  restoreGame: function(savedGame) {
    this.gameState = { ...savedGame };
    
    // Load region SVG
    UIManager.loadRegionSVG(this.gameState.currentRegion.svgFile);
    
    // Restore UI state
    const remainingAttempts = this.gameState.maxAttempts - this.gameState.attempts;
    UIManager.updateAttemptsDisplay(remainingAttempts);
    UIManager.clearGuesses();
    
    // Restore previous guesses
    this.gameState.guesses.forEach(guess => {
      UIManager.addGuessToDisplay(guess, guess.correct);
    });
    
    // Check if game was completed
    if (this.gameState.gameComplete) {
      UIManager.disableInput();
      // Optionally show results modal again
    } else {
      UIManager.enableInput();
    }
    
    console.log(`📥 Restored game with ${this.gameState.attempts} attempts`);
  },
  
  /** Make a guess
   *  @param {Object} region - Guessed region object
   */
  makeGuess: function(region) {
    if (this.gameState.gameComplete) {
      console.log('⚠️ Game already completed');
      return;
    }
    
    if (this.gameState.attempts >= this.gameState.maxAttempts) {
      console.log('⚠️ No attempts remaining');
      return;
    }
    
    // Check if region was already guessed
    const alreadyGuessed = this.gameState.guesses.some(guess => 
      guess.region.id === region.id
    );
    
    if (alreadyGuessed) {
      UIManager.showInputError('Vous avez déjà deviné cette région');
      return;
    }
    
    console.log(`🎯 Guess: ${region.name}`);
    
    // Increment attempts
    this.gameState.attempts++;
    
    // Check if correct
    const isCorrect = region.id === this.gameState.currentRegion.id;
    
    // Generate feedback
    const feedback = this.generateFeedback(region, isCorrect);
    
    // Create guess object
    const guess = {
      region: region,
      correct: isCorrect,
      feedback: feedback,
      timestamp: new Date()
    };
    
    // Add guess to game state
    this.gameState.guesses.push(guess);
    
    // Update UI
    UIManager.addGuessToDisplay(guess, isCorrect);
    const remainingAttempts = this.gameState.maxAttempts - this.gameState.attempts;
    UIManager.updateAttemptsDisplay(remainingAttempts);
    
    // Check if game is complete
    if (isCorrect || this.gameState.attempts >= this.gameState.maxAttempts) {
      this.endGame(isCorrect);
    } else {
      // Save current game state
      StorageManager.saveCurrentGame(this.gameState);
    }
  },
  
  /** Generate feedback for a guess
   *  @param {Object} guessedRegion - The guessed region
   *  @param {boolean} isCorrect - Whether the guess is correct
   *  @returns {Object} Feedback object
   */
  generateFeedback: function(guessedRegion, isCorrect) {
    const correctRegion = this.gameState.currentRegion;
    
    if (isCorrect) {
      // Provide information about the correct region
      return {
        population: correctRegion.population,
        majorCities: correctRegion.majorCities.map(city => city.name),
        features: correctRegion.features,
        industries: correctRegion.industries
      };
    } else {
      // Provide proximity and comparison information
      const distance = RegionUtils.calculateDistance(guessedRegion, correctRegion);
      const direction = RegionUtils.calculateDirection(guessedRegion, correctRegion);
      const populationComparison = RegionUtils.comparePopulation(guessedRegion, correctRegion);
      
      return {
        distance: distance,
        direction: direction,
        populationComparison: populationComparison,
        guessedRegion: guessedRegion.name
      };
    }
  },
  
  /**
  * End the game
  * @param {boolean} won - Whether the game was won
  */
  endGame: function(won) {
    console.log(`🎮 Game ended - ${won ? 'Won' : 'Lost'}`);
    
    // Update game state
    this.gameState.gameComplete = true;
    this.gameState.won = won;
    this.gameState.endTime = new Date();
    
    // Update statistics
    StorageManager.updateStats(won, this.gameState.attempts);
    
    // Clear current game from storage
    StorageManager.clearCurrentGame();
    
    // Update UI
    UIManager.disableInput();
    UIManager.handleGameEnd(won, this.gameState.currentRegion, this.gameState.attempts);
    
    console.log(`📊 Final score: ${this.gameState.attempts}/${this.gameState.maxAttempts}`);
  },
  
  /**
  * Get current game state
  * @returns {Object} Current game state
  */
  getGameState: function() {
    return { ...this.gameState };
  },
  
  /**
  * Check if two dates are the same day
  * @param {Date} date1 - First date
  * @param {Date} date2 - Second date
  * @returns {boolean} True if same day
  */
  isSameDay: function(date1, date2) {
    return date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate();
  },
  
  /**
  * Reset game (for testing purposes)
  */
  resetGame: function() {
    console.log('🔄 Resetting game...');
    
    // Clear storage
    StorageManager.clearCurrentGame();
    
    // Start new game
    this.initializeNewGame();
  },
  
  /**
  * Get game statistics
  * @returns {Object} Game statistics
  */
  getStats: function() {
    return StorageManager.getStats();
  },
  
  /**
  * Export game data
  * @returns {Object} Game data for backup
  */
  exportData: function() {
    return {
      gameState: this.gameState,
      storageData: StorageManager.exportData(),
      exportDate: new Date().toISOString()
    };
  },
  
  /**
  * Get time until next game
  * @returns {Object} Time remaining until next game
  */
  getTimeUntilNextGame: function() {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const msUntilTomorrow = tomorrow.getTime() - now.getTime();
    
    const hours = Math.floor(msUntilTomorrow / (1000 * 60 * 60));
    const minutes = Math.floor((msUntilTomorrow % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((msUntilTomorrow % (1000 * 60)) / 1000);
    
    return { hours, minutes, seconds, ms: msUntilTomorrow };
  },
  
  /**
  * Check if it's a new day and reset if needed
  */
  checkNewDay: function() {
    const savedGame = StorageManager.getCurrentGame();
    if (!savedGame) return;
    
    const savedDate = new Date(savedGame.date);
    const today = new Date();
    
    if (!this.isSameDay(savedDate, today)) {
      console.log('📅 New day detected, starting fresh game');
      this.initializeNewGame();
    }
  },
  
  /**
  * Show initialization error to user
  * @param {Error} error - The initialization error
  */
  showInitializationError: function(error) {
    const container = document.querySelector('.container');
    if (container) {
      container.innerHTML = `
                <div class="error-container" style="text-align: center; padding: 40px;">
                    <h2 style="color: var(--danger-color);">❌ Erreur d'initialisation</h2>
                    <p>Impossible de charger les données des régions du Québec.</p>
                    <p style="font-size: 0.9rem; color: #666; margin-top: 20px;">
                        Erreur: ${error.message}
                    </p>
                    <button onclick="location.reload()" 
                            style="margin-top: 20px; padding: 10px 20px; background: var(--primary-color); color: white; border: none; border-radius: 5px; cursor: pointer;">
                        Réessayer
                    </button>
                </div>
            `;
    }
  }
};

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', async function() {
  await GameManager.init();
});

// Check for new day every minute
setInterval(() => {
  GameManager.checkNewDay();
}, 60000);

// Export for use in other files or console debugging
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameManager;
} else if (typeof window !== 'undefined') {
  window.GameManager = GameManager;
}