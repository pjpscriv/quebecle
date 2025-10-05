// Québecle - Local Storage Management

const StorageManager = {
    // Storage keys
    KEYS: {
        GAME_STATS: 'quebecle_stats',
        LAST_PLAYED: 'quebecle_last_played',
        CURRENT_GAME: 'quebecle_current_game'
    },

    /**
     * Initialize storage with default values if not exists
     */
    init: function() {
        if (!this.getStats()) {
            this.saveStats(this.getDefaultStats());
        }
    },

    /**
     * Get default statistics structure
     * @returns {Object} Default stats object
     */
    getDefaultStats: function() {
        return {
            gamesPlayed: 0,
            gamesWon: 0,
            currentStreak: 0,
            maxStreak: 0,
            guessDistribution: {
                1: 0,
                2: 0,
                3: 0,
                4: 0,
                5: 0
            },
            lastPlayed: null
        };
    },

    /**
     * Get game statistics from local storage
     * @returns {Object|null} Stats object or null if not found
     */
    getStats: function() {
        try {
            const stats = localStorage.getItem(this.KEYS.GAME_STATS);
            return stats ? JSON.parse(stats) : null;
        } catch (error) {
            console.error('Error loading stats from localStorage:', error);
            return null;
        }
    },

    /**
     * Save game statistics to local storage
     * @param {Object} stats - Stats object to save
     */
    saveStats: function(stats) {
        try {
            localStorage.setItem(this.KEYS.GAME_STATS, JSON.stringify(stats));
        } catch (error) {
            console.error('Error saving stats to localStorage:', error);
        }
    },

    /**
     * Update statistics after a game
     * @param {boolean} won - Whether the game was won
     * @param {number} attempts - Number of attempts used
     */
    updateStats: function(won, attempts) {
        const stats = this.getStats() || this.getDefaultStats();
        
        stats.gamesPlayed++;
        stats.lastPlayed = new Date().toISOString();
        
        if (won) {
            stats.gamesWon++;
            stats.currentStreak++;
            stats.maxStreak = Math.max(stats.maxStreak, stats.currentStreak);
            
            // Update guess distribution
            if (attempts >= 1 && attempts <= 5) {
                stats.guessDistribution[attempts]++;
            }
        } else {
            stats.currentStreak = 0;
        }
        
        this.saveStats(stats);
    },

    /**
     * Get win percentage
     * @returns {number} Win percentage (0-100)
     */
    getWinPercentage: function() {
        const stats = this.getStats();
        if (!stats || stats.gamesPlayed === 0) return 0;
        
        return Math.round((stats.gamesWon / stats.gamesPlayed) * 100);
    },

    /**
     * Get current game state from local storage
     * @returns {Object|null} Current game state or null
     */
    getCurrentGame: function() {
        try {
            const game = localStorage.getItem(this.KEYS.CURRENT_GAME);
            return game ? JSON.parse(game) : null;
        } catch (error) {
            console.error('Error loading current game from localStorage:', error);
            return null;
        }
    },

    /**
     * Save current game state to local storage
     * @param {Object} gameState - Current game state
     */
    saveCurrentGame: function(gameState) {
        try {
            localStorage.setItem(this.KEYS.CURRENT_GAME, JSON.stringify(gameState));
        } catch (error) {
            console.error('Error saving current game to localStorage:', error);
        }
    },

    /**
     * Clear current game from local storage
     */
    clearCurrentGame: function() {
        try {
            localStorage.removeItem(this.KEYS.CURRENT_GAME);
        } catch (error) {
            console.error('Error clearing current game from localStorage:', error);
        }
    },

    /**
     * Check if user has played today
     * @returns {boolean} True if played today
     */
    hasPlayedToday: function() {
        const stats = this.getStats();
        if (!stats || !stats.lastPlayed) return false;
        
        const lastPlayed = new Date(stats.lastPlayed);
        const today = new Date();
        
        return lastPlayed.toDateString() === today.toDateString();
    },

    /**
     * Get last played date
     * @returns {Date|null} Last played date or null
     */
    getLastPlayedDate: function() {
        const stats = this.getStats();
        if (!stats || !stats.lastPlayed) return null;
        
        return new Date(stats.lastPlayed);
    },

    /**
     * Export all data for backup
     * @returns {Object} All stored data
     */
    exportData: function() {
        return {
            stats: this.getStats(),
            currentGame: this.getCurrentGame(),
            exportDate: new Date().toISOString()
        };
    },

    /**
     * Import data from backup
     * @param {Object} data - Data to import
     * @returns {boolean} Success status
     */
    importData: function(data) {
        try {
            if (data.stats) {
                this.saveStats(data.stats);
            }
            if (data.currentGame) {
                this.saveCurrentGame(data.currentGame);
            }
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    },

    /**
     * Clear all stored data
     */
    clearAllData: function() {
        try {
            Object.values(this.KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
        } catch (error) {
            console.error('Error clearing data:', error);
        }
    },

    /**
     * Check if localStorage is available
     * @returns {boolean} True if localStorage is available
     */
    isStorageAvailable: function() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (error) {
            return false;
        }
    },

    /**
     * Get storage usage information
     * @returns {Object} Storage usage info
     */
    getStorageInfo: function() {
        if (!this.isStorageAvailable()) {
            return { available: false };
        }

        let totalSize = 0;
        let quebecleSize = 0;

        try {
            // Calculate total localStorage usage
            for (let key in localStorage) {
                if (localStorage.hasOwnProperty(key)) {
                    totalSize += localStorage[key].length;
                    if (key.startsWith('quebecle_')) {
                        quebecleSize += localStorage[key].length;
                    }
                }
            }

            return {
                available: true,
                totalSize: totalSize,
                quebecleSize: quebecleSize,
                totalSizeFormatted: this.formatBytes(totalSize),
                quebeecleSizeFormatted: this.formatBytes(quebecleSize)
            };
        } catch (error) {
            return { available: true, error: error.message };
        }
    },

    /**
     * Format bytes to human readable string
     * @param {number} bytes - Bytes to format
     * @returns {string} Formatted string
     */
    formatBytes: function(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
};

// Initialize storage when script loads
if (typeof window !== 'undefined') {
    StorageManager.init();
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageManager;
}