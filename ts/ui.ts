import { GameService } from './game';
import { $, $id, onClick, onInput, onEnterPress, onEscPress } from './helpers';
import { RegionService } from './regions';
import { StorageService } from './storage';
import { GameState, Region, RegionUtilsType, UIElements } from './types';


export class UIService {
  private els: UIElements = {} as UIElements;
  private inputs: any;
  private outputs: any;
  private containers: any;

  private gameService?: GameService;

  constructor(
    private regionService: RegionService,
    private storageService: StorageService
  ) {
    // Inputs
    let regionInput = $id('region-input') as HTMLInputElement;
    let submitBtn = $id('submit-guess') as HTMLButtonElement;
    let statsBtn = $id('stats-btn') as HTMLButtonElement;
    let shareBtn = $id('share-btn') as HTMLButtonElement;
    let closeModalBtn = $id('close-modal') as HTMLButtonElement;

    // Outputs / Displays
    let attemptsCount = $id('attempts-count');
    let attemptsText = $id('attempts-text');
    let guessesList = $id('guesses-list');
    let regionsList = $id('regions-list');
    let regionSvgContainer = $('.region-svg-container');
    let gameEndButtons = $id('game-end-buttons');
    let statsModal = $id('stats-modal');
    let gamesPlayedStat = $id('games-played');
    let winPercentageStat = $id('win-percentage');
    let currentStreakStat = $id('current-streak');
    let maxStreakStat = $id('max-streak');

    this.els = {
      regionInput: regionInput,
      submitBtn: submitBtn,
      attemptsCount: attemptsCount,
      attemptsText: attemptsText,
      guessesList: guessesList,
      regionsList: regionsList,
      regionSvgContainer: regionSvgContainer,
      
      // Game end buttons
      gameEndButtons: gameEndButtons,
      statsBtn: statsBtn,
      shareBtn: shareBtn,
      
      // Modal elements
      statsModal: statsModal,
      closeModalBtn: closeModalBtn,
      
      // Stats elements
      gamesPlayedStat: gamesPlayedStat,
      winPercentageStat: winPercentageStat,
      currentStreakStat: currentStreakStat,
      maxStreakStat: maxStreakStat,
    };

    // Input changes
    onInput(this.els.regionInput, this.validateInput.bind(this));

    // Form submission
    onClick(this.els.submitBtn, this.handleGuessSubmission.bind(this));
    onEnterPress(this.els.regionInput, this.handleGuessSubmission.bind(this));

    // Header button events
    onClick(this.els.statsBtn, this.showStatsModal.bind(this));
    onClick(this.els.shareBtn, this.shareResults.bind(this));

    // Close modal events
    onClick(this.els.closeModalBtn, (() => this.setShowModal(false)).bind(this));
    onClick(this.els.statsModal, ((e: MouseEvent) => {
      if (e.target !== this.els.statsModal) {
        this.setShowModal(false);
      }
    }).bind(this));
    onEscPress((() => this.setShowModal(false)).bind(this));
  }

  
  public async init(gameService: GameService): Promise<void> {
    await this.setupAutocomplete();
    this.updateAttemptsDisplay();
    this.gameService = gameService;
  }

  
  // Setup autocomplete for region input
  private async setupAutocomplete(): Promise<void> {
    try {
      const regionNames = this.regionService.getAllRegionNames();
      
      // Clear existing options
      if (this.els.regionsList) {
        this.els.regionsList.innerHTML = '';
        
        // Add options for each region
        regionNames.forEach((name: string) => {
          const option = document.createElement('option');
          option.value = name;
          this.els.regionsList!.appendChild(option);
        });
      }
      
      console.log(`✅ Autocomplete setup with ${regionNames.length} regions`);
    } catch (error) {
      console.error('❌ Error setting up autocomplete:', error);
    }
  }
  
  private handleGuessSubmission(): void {
    if (!this.els.regionInput) return;
    
    const input = this.els.regionInput.value.trim();
    
    if (!input) {
      this.showInputError('Veuillez entrer le nom d\'une région');
      return;
    }
    
    // TODO: This will need to be injected as a dependency
    const region = this.regionService?.findRegionByName(input);
    if (!region) {
      this.showInputError('Région non reconnue. Vérifiez l\'orthographe.');
      return;
    }
    
    // Clear any previous errors
    this.clearInputError();
    
    // TODO: Submit guess through game manager - needs dependency injection
    if (typeof this.gameService !== 'undefined') {
      this.gameService.makeGuess(region);
    }
    
    // Clear input
    this.els.regionInput.value = '';
  }
  
  private validateInput(): void {
    if (!this.els.regionInput || !this.els.submitBtn) return;
    
    const input = this.els.regionInput.value.trim();
    
    if (input.length === 0) {
      this.els.submitBtn.disabled = false;
      return;
    }
    
    // TODO: This will need to be injected as a dependency
    const region = this.regionService?.findRegionByName(input);
    this.els.submitBtn.disabled = !region;
  }
  
  private showInputError(message: string): void {
    if (!this.els.regionInput) return;
    
    this.els.regionInput.classList.add('error');
    this.els.regionInput.placeholder = message;
    this.els.regionInput.value = '';
    
    // Remove error styling after a delay
    setTimeout(() => {
      this.clearInputError();
    }, 3000);
  }
  
  private clearInputError(): void {
    if (!this.els.regionInput) return;
    
    this.els.regionInput.classList.remove('error');
    this.els.regionInput.placeholder = 'Entrez le nom d\'une région...';
  }
  
  public updateAttemptsDisplay(remaining: number = 5): void {
    if (!this.els.attemptsCount) return;
    
    this.els.attemptsCount.textContent = remaining.toString();
    
    // Change color based on remaining attempts
    if (remaining <= 1) {
      this.els.attemptsCount.style.color = 'var(--danger-color)';
    } else if (remaining <= 2) {
      this.els.attemptsCount.style.color = 'var(--warning-color)';
    } else {
      this.els.attemptsCount.style.color = 'var(--primary-color)';
    }
  }
  
  public addGuessToDisplay(guess: { region: Region; feedback: any }, isCorrect: boolean): void {
    if (!this.els.guessesList) return;
    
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
    
    this.els.guessesList.appendChild(guessElement);
    
    // Scroll to the new guess
    guessElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  
  private formatFeedback(feedback: any, isCorrect: boolean): string {
    if (isCorrect) {
      return `
        <strong>✅ Correct!</strong><br>
        <strong>Population</strong>: ${feedback.population?.toLocaleString()} habitants<br>
        <strong>Villes principales</strong>: ${feedback.majorCities?.join(', ')}<br>
        <strong>Caractéristiques</strong>: ${feedback.features?.join(', ')}<br>
        <strong>Industries</strong>: ${feedback.industries?.join(', ')}
    `;
    } else {
      // TODO: This will need to be injected as a dependency
      const arrow = this.regionService?.getDirectionArrow(feedback.direction) || '❓';
      return `
        <div><strong>${feedback.guessedRegion}</strong></div>
        <div><strong>${feedback.distance} km</strong></div>
        <div>${arrow}</div>
      `;
    }
  }
  
  public loadRegionSVG(svgFileName: string): void {
    if (!this.els.regionSvgContainer) return;
    
    const svgPath = `data/boundaries/${svgFileName}`;
    
    // Show loading state
    this.els.regionSvgContainer.innerHTML = `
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
        if (!this.els.regionSvgContainer) return;
        
        this.els.regionSvgContainer.innerHTML = svgContent;
        
        // Style the SVG for better display
        const svg = this.els.regionSvgContainer.querySelector('svg');
        if (svg) {
          svg.style.maxWidth = '100%';
          svg.style.maxHeight = '100%';
          svg.style.width = 'auto';
          svg.style.height = 'auto';
          
          // Change fill color to primary color
          const paths = svg.querySelectorAll('path, polygon, rect, circle, ellipse');
          paths.forEach(path => {
            (path as HTMLElement).style.fill = 'var(--primary-color)';
          });
        }
        
        console.log(`✅ SVG loaded: ${svgFileName}`);
      })
      .catch(error => {
        console.error('❌ Error loading SVG:', error);
        this.showSVGPlaceholder(svgFileName);
      });
  }

  private showSVGPlaceholder(svgFileName: string): void {
    if (!this.els.regionSvgContainer) return;
    
    this.els.regionSvgContainer.innerHTML = `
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
  }

  public handleGameEnd(won: boolean, correctRegion: Region, attempts: number): void {
    // Update the stats in the background
    this.updateStatsDisplay();
    
    // Show the game end buttons
    this.showGameEndButtons();
    
    // Log the result
    console.log(won ? `🎉 Game won in ${attempts} attempts!` : `😞 Game lost. Answer was ${correctRegion.name}`);
  }

  public showStatsModal(): void {
    this.updateStatsDisplay();
    this.setShowModal(true);
  }
  
  private updateStatsDisplay(): void {
    // TODO: This will need to be injected as a dependency
    const stats = this.storageService?.getStats();
    if (!stats) return;
    
    if (this.els.gamesPlayedStat) {
      this.els.gamesPlayedStat.textContent = stats.gamesPlayed.toString();
    }
    if (this.els.winPercentageStat) {
      const winPercentage = this.storageService?.getWinPercentage() || 0;
      this.els.winPercentageStat.textContent = winPercentage + '%';
    }
    if (this.els.currentStreakStat) {
      this.els.currentStreakStat.textContent = stats.currentStreak.toString();
    }
    if (this.els.maxStreakStat) {
      this.els.maxStreakStat.textContent = stats.maxStreak.toString();
    }
  }

  private setShowModal(visible: boolean): void {
    if (visible) {
      this.els.statsModal?.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    } else {
      this.els.statsModal?.classList.add('hidden');
      document.body.style.overflow = '';
    }
  }
  
  private shareResults(): void {
    // TODO: This will need to be injected as a dependency
    if (typeof this.gameService === 'undefined') return;
    
    const gameState = this.gameService.getGameState();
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
  }
  
  private generateShareText(gameState: GameState): string {
    const date = new Date().toLocaleDateString('fr-CA');
    const result = gameState.won ? `${gameState.attempts}/5` : 'X/5';
    
    let shareText = `Québecle ${date}\n${result}\n\n`;
    
    // Add attempt indicators
    gameState.guesses.forEach((guess) => {
      shareText += (guess as any).correct ? '🟩' : '🟥';
    });
    
    // Add remaining attempts if lost
    if (!gameState.won) {
      const remaining = 5 - gameState.attempts;
      shareText += '⬛'.repeat(remaining);
    }
    
    shareText += '\n\n'+ window.location.href;
    
    return shareText;
  }
  
  private copyToClipboard(text: string): void {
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
  }
  
  private fallbackCopyToClipboard(text: string): void {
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
  }
  
  private showToast(message: string): void {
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
  }
  
  /**
  * Disable game input (when game is complete)
  */
  public disableInput(): void {
    if (this.els.regionInput) {
      this.els.regionInput.disabled = true;
      this.els.regionInput.placeholder = 'Partie terminée';
    }
    if (this.els.submitBtn) {
      this.els.submitBtn.disabled = true;
    }
  }

  public enableInput(): void {
    if (this.els.regionInput) {
      this.els.regionInput.disabled = false;
      this.els.regionInput.placeholder = 'Entrez le nom d\'une région...';
    }
    if (this.els.submitBtn) {
      this.els.submitBtn.disabled = false;
    }
  }

  public clearGuesses(): void {
    if (this.els.guessesList) {
      this.els.guessesList.innerHTML = '';
    }
  }

  public showGameEndButtons(): void {
    this.els.gameEndButtons?.classList.remove('hidden');
  }
  
  // Hide game end buttons
  public hideGameEndButtons(): void {
    this.els.gameEndButtons?.classList.add('hidden');
  }
}

