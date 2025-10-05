// Québecle - User Interface Management

const UIManager = {
  // DOM element references (will be populated on init)
  elements: {},
  
  /**
  * Initialize UI manager and bind events
  */
  init: async function() {
    this.cacheElements();
    this.bindEvents();
    await this.setupAutocomplete();
    this.updateAttemptsDisplay();
  },
  
  /**
  * Cache DOM elements for performance
  */
  cacheElements: function() {
    this.elements = {
      regionInput: document.getElementById('region-input'),
      submitBtn: document.getElementById('submit-guess'),
      attemptsCount: document.getElementById('attempts-count'),
      attemptsText: document.getElementById('attempts-text'),
      guessesList: document.getElementById('guesses-list'),
      regionsList: document.getElementById('regions-list'),
      regionSvgContainer: document.querySelector('.region-svg-container'),
      
      // Game end buttons
      gameEndButtons: document.getElementById('game-end-buttons'),
      statsBtn: document.getElementById('stats-btn'),
      shareBtn: document.getElementById('share-btn'),
      
      // Modal elements
      statsModal: document.getElementById('stats-modal'),
      closeModalBtn: document.getElementById('close-modal'),
      
      // Stats elements
      gamesPlayedStat: document.getElementById('games-played'),
      winPercentageStat: document.getElementById('win-percentage'),
      currentStreakStat: document.getElementById('current-streak'),
      maxStreakStat: document.getElementById('max-streak')
    };
  },
  
  /**
  * Bind event listeners
  */
  bindEvents: function() {
    // Form submission
    this.elements.submitBtn.addEventListener('click', (e) => {
      e.preventDefault();
      this.handleGuessSubmission();
    });
    
    // Enter key on input
    this.elements.regionInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.handleGuessSubmission();
      }
    });
    
    // Input changes
    this.elements.regionInput.addEventListener('input', () => {
      this.validateInput();
    });
    
    // Header button events
    this.elements.statsBtn.addEventListener('click', () => {
      this.showStatsModal();
    });
    
    this.elements.shareBtn.addEventListener('click', () => {
      this.shareResults();
    });
    
    // Modal events
    this.elements.closeModalBtn.addEventListener('click', () => {
      this.hideModal();
    });
    
    // Close modal on background click
    this.elements.statsModal.addEventListener('click', (e) => {
      if (e.target === this.elements.statsModal) {
        this.hideModal();
      }
    });
    
    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.elements.statsModal.classList.contains('hidden')) {
        this.hideModal();
      }
    });
  },
  
  /**
  * Setup autocomplete for region input
  */
  setupAutocomplete: async function() {
    try {
      // Ensure regions are loaded
      if (typeof RegionUtils !== 'undefined' && RegionUtils.ensureRegionsLoaded) {
        await RegionUtils.ensureRegionsLoaded();
      }
      
      const regionNames = RegionUtils.getAllRegionNames();
      
      // Clear existing options
      this.elements.regionsList.innerHTML = '';
      
      // Add options for each region
      regionNames.forEach(name => {
        const option = document.createElement('option');
        option.value = name;
        this.elements.regionsList.appendChild(option);
      });
      
      console.log(`✅ Autocomplete setup with ${regionNames.length} regions`);
    } catch (error) {
      console.error('❌ Error setting up autocomplete:', error);
    }
  },
  
  /**
  * Handle guess submission
  */
  handleGuessSubmission: function() {
    const input = this.elements.regionInput.value.trim();
    
    if (!input) {
      this.showInputError('Veuillez entrer le nom d\'une région');
      return;
    }
    
    const region = RegionUtils.findRegionByName(input);
    if (!region) {
      this.showInputError('Région non reconnue. Vérifiez l\'orthographe.');
      return;
    }
    
    // Clear any previous errors
    this.clearInputError();
    
    // Submit guess through game manager
    if (typeof GameManager !== 'undefined') {
      GameManager.makeGuess(region);
    }
    
    // Clear input
    this.elements.regionInput.value = '';
  },
  
  /**
  * Validate input field
  */
  validateInput: function() {
    const input = this.elements.regionInput.value.trim();
    
    if (input.length === 0) {
      this.elements.submitBtn.disabled = false;
      return;
    }
    
    const region = RegionUtils.findRegionByName(input);
    this.elements.submitBtn.disabled = !region;
  },
  
  /**
  * Show input error message
  * @param {string} message - Error message to display
  */
  showInputError: function(message) {
    this.elements.regionInput.classList.add('error');
    this.elements.regionInput.placeholder = message;
    this.elements.regionInput.value = '';
    
    // Remove error styling after a delay
    setTimeout(() => {
      this.clearInputError();
    }, 3000);
  },
  
  /**
  * Clear input error styling
  */
  clearInputError: function() {
    this.elements.regionInput.classList.remove('error');
    this.elements.regionInput.placeholder = 'Entrez le nom d\'une région...';
  },
  
  /**
  * Update attempts display
  * @param {number} remaining - Remaining attempts
  */
  updateAttemptsDisplay: function(remaining = 5) {
    this.elements.attemptsCount.textContent = remaining;
    
    // Change color based on remaining attempts
    if (remaining <= 1) {
      this.elements.attemptsCount.style.color = 'var(--danger-color)';
    } else if (remaining <= 2) {
      this.elements.attemptsCount.style.color = 'var(--warning-color)';
    } else {
      this.elements.attemptsCount.style.color = 'var(--primary-color)';
    }
  },
  
  /**
  * Add a guess to the display
  * @param {Object} guess - Guess object with region and feedback
  * @param {boolean} isCorrect - Whether the guess was correct
  */
  addGuessToDisplay: function(guess, isCorrect) {
    const guessElement = document.createElement('div');
    guessElement.className = `guess-item ${isCorrect ? 'correct' : 'incorrect'} fade-in`;
    
    if (isCorrect) {
      // For correct guesses, keep the header + content structure
      const guessName = document.createElement('div');
      guessName.className = 'guess-name';
      guessName.textContent = guess.region.name;
      
      const guessFeedback = document.createElement('div');
      guessFeedback.className = 'guess-feedback';
      guessFeedback.innerHTML = this.formatFeedback(guess.feedback, isCorrect);
      
      guessElement.appendChild(guessName);
      guessElement.appendChild(guessFeedback);
    } else {
      // For incorrect guesses, no header
      const guessFeedback = document.createElement('div');
      guessFeedback.className = 'guess-feedback';
      guessFeedback.innerHTML = this.formatFeedback(guess.feedback, isCorrect);
      
      guessElement.appendChild(guessFeedback);
    }
    
    this.elements.guessesList.appendChild(guessElement);
    
    // Scroll to the new guess
    guessElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },
  
  /**
  * Format feedback for display
  * @param {Object} feedback - Feedback object
  * @param {boolean} isCorrect - Whether the guess was correct
  * @returns {string} Formatted HTML feedback
  */
  formatFeedback: function(feedback, isCorrect) {
    if (isCorrect) {
      return `
        <strong>✅ Correct!</strong><br>
        <strong>Population</strong>: ${feedback.population?.toLocaleString()} habitants<br>
        <strong>Villes principales</strong>: ${feedback.majorCities?.join(', ')}<br>
        <strong>Caractéristiques</strong>: ${feedback.features?.join(', ')}<br>
        <strong>Industries</strong>: ${feedback.industries?.join(', ')}
    `;
    } else {
      const arrow = RegionUtils.getDirectionArrow(feedback.direction);
      return `
        <div><strong>${feedback.guessedRegion}</strong></div>
        <div><strong>${feedback.distance} km</strong></div>
        <div>${arrow}</div>
      `;
    }
  },
  
  /**
  * Load and display region SVG
  * @param {string} svgFileName - Name of the SVG file
  */
  loadRegionSVG: function(svgFileName) {
    const svgPath = `data/boundaries/${svgFileName}`;
    
    // Show loading state
    this.elements.regionSvgContainer.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #666; font-size: 0.9rem;">
        <div style="text-align: center;">
          <div style="font-size: 1.5rem; margin-bottom: 10px;">⏳</div>
          <div>Chargement...</div>
        </div>
      </div>
    `;
    
    // Load SVG file
    fetch(svgPath)
      .then(response => {
        if (!response.ok) {
          throw new Error(`Failed to load SVG: ${response.status}`);
        }
        return response.text();
      })
      .then(svgContent => {
        this.elements.regionSvgContainer.innerHTML = svgContent;
        
        // Style the SVG for better display
        const svg = this.elements.regionSvgContainer.querySelector('svg');
        if (svg) {
          svg.style.maxWidth = '100%';
          svg.style.maxHeight = '100%';
          svg.style.width = 'auto';
          svg.style.height = 'auto';
          
          // Change fill color to primary color
          const paths = svg.querySelectorAll('path, polygon, rect, circle, ellipse');
          paths.forEach(path => {
            path.style.fill = 'var(--primary-color)';
          });
        }
        
        console.log(`✅ SVG loaded: ${svgFileName}`);
      })
      .catch(error => {
        console.error('❌ Error loading SVG:', error);
        this.showSVGPlaceholder(svgFileName);
      });
  },

  /**
  * Show SVG placeholder when loading fails
  * @param {string} svgFileName - Name of the SVG file that failed to load
  */
  showSVGPlaceholder: function(svgFileName) {
    this.elements.regionSvgContainer.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #666; font-size: 0.9rem;">
        <div style="text-align: center;">
          <div style="font-size: 2rem; margin-bottom: 10px;">🗺️</div>
          <div>Contour de la région à deviner</div>
          <div style="font-size: 0.8rem; margin-top: 5px; opacity: 0.7; color: var(--danger-color);">
            Erreur de chargement: ${svgFileName}
          </div>
        </div>
      </div>
    `;
  },

  /**
  * Handle game end (no modal shown automatically)
  * @param {boolean} won - Whether the game was won
  * @param {Object} correctRegion - The correct region
  * @param {number} attempts - Number of attempts used
  */
  handleGameEnd: function(won, correctRegion, attempts) {
    // Update the stats in the background
    this.updateStatsDisplay();
    
    // Show the game end buttons
    this.showGameEndButtons();
    
    // Log the result
    console.log(won ? `🎉 Game won in ${attempts} attempts!` : `😞 Game lost. Answer was ${correctRegion.name}`);
  },

  /**
  * Show stats modal
  */
  showStatsModal: function() {
    this.updateStatsDisplay();
    this.showModal();
  },
  
  /**
  * Update statistics display
  */
  updateStatsDisplay: function() {
    const stats = StorageManager.getStats();
    if (!stats) return;
    
    this.elements.gamesPlayedStat.textContent = stats.gamesPlayed;
    this.elements.winPercentageStat.textContent = StorageManager.getWinPercentage() + '%';
    this.elements.currentStreakStat.textContent = stats.currentStreak;
    this.elements.maxStreakStat.textContent = stats.maxStreak;
  },
  
  /**
  * Show modal
  */
  showModal: function() {
    this.elements.statsModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  },
  
  /**
  * Hide modal
  */
  hideModal: function() {
    this.elements.statsModal.classList.add('hidden');
    document.body.style.overflow = '';
  },
  
  /**
  * Share game results
  */
  shareResults: function() {
    if (typeof GameManager === 'undefined') return;
    
    const gameState = GameManager.getGameState();
    if (!gameState.gameComplete) return;
    
    const resultText = this.generateShareText(gameState);
    
    if (navigator.share) {
      // Use Web Share API if available
      navigator.share({
        title: 'Québecle',
        text: resultText,
        url: window.location.href
      }).catch(error => {
        console.log('Error sharing:', error);
        this.copyToClipboard(resultText);
      });
    } else {
      // Fallback to clipboard
      this.copyToClipboard(resultText);
    }
  },
  
  /**
  * Generate share text
  * @param {Object} gameState - Current game state
  * @returns {string} Share text
  */
  generateShareText: function(gameState) {
    const date = new Date().toLocaleDateString('fr-CA');
    const result = gameState.won ? `${gameState.attempts}/5` : 'X/5';
    
    let shareText = `Québecle ${date}\n${result}\n\n`;
    
    // Add attempt indicators
    gameState.guesses.forEach((guess, index) => {
      shareText += guess.correct ? '🟩' : '🟥';
    });
    
    // Add remaining attempts if lost
    if (!gameState.won) {
      const remaining = 5 - gameState.attempts;
      shareText += '⬛'.repeat(remaining);
    }
    
    shareText += '\n\n'+ window.location.href;
    
    return shareText;
  },
  
  /**
  * Copy text to clipboard
  * @param {string} text - Text to copy
  */
  copyToClipboard: function(text) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        this.showToast('Résultats copiés dans le presse-papiers!');
      }).catch(error => {
        console.error('Error copying to clipboard:', error);
        this.fallbackCopyToClipboard(text);
      });
    } else {
      this.fallbackCopyToClipboard(text);
    }
  },
  
  /**
  * Fallback method to copy to clipboard
  * @param {string} text - Text to copy
  */
  fallbackCopyToClipboard: function(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      document.execCommand('copy');
      this.showToast('Résultats copiés dans le presse-papiers!');
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      this.showToast('Impossible de copier automatiquement. Sélectionnez et copiez manuellement.');
    }
    
    document.body.removeChild(textArea);
  },
  
  /**
  * Show toast notification
  * @param {string} message - Message to display
  */
  showToast: function(message) {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--dark-color);
            color: var(--secondary-color);
            padding: 12px 20px;
            border-radius: var(--border-radius);
            z-index: 2000;
            animation: fadeIn 0.3s ease-in;
        `;
    
    document.body.appendChild(toast);
    
    // Remove toast after delay
    setTimeout(() => {
      toast.style.animation = 'fadeOut 0.3s ease-out';
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 300);
    }, 3000);
  },
  
  /**
  * Disable game input (when game is complete)
  */
  disableInput: function() {
    this.elements.regionInput.disabled = true;
    this.elements.submitBtn.disabled = true;
    this.elements.regionInput.placeholder = 'Partie terminée';
  },
  
  /**
  * Enable game input
  */
  enableInput: function() {
    this.elements.regionInput.disabled = false;
    this.elements.submitBtn.disabled = false;
    this.elements.regionInput.placeholder = 'Entrez le nom d\'une région...';
  },
  
  /**
  * Clear all guesses from display
  */
  clearGuesses: function() {
    this.elements.guessesList.innerHTML = '';
  },

  /**
  * Show game end buttons
  */
  showGameEndButtons: function() {
    this.elements.gameEndButtons.classList.remove('hidden');
  },

  /**
  * Hide game end buttons
  */
  hideGameEndButtons: function() {
    this.elements.gameEndButtons.classList.add('hidden');
  }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = UIManager;
}