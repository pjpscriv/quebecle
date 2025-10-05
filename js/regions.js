// Québecle - Region Data and Utilities

// Quebec Regions Data - Loaded from JSON
let QUEBEC_REGIONS = [];

/**
* Load regions data from JSON file
* @returns {Promise<Array>} Promise that resolves to regions array
*/
async function loadRegionsData() {
  try {
    const response = await fetch('data/regions.json');
    if (!response.ok) {
      throw new Error(`Failed to load regions data: ${response.status}`);
    }
    const data = await response.json();
    QUEBEC_REGIONS = data.regions;
    console.log(`✅ Loaded ${QUEBEC_REGIONS.length} Quebec regions from JSON`);
    return QUEBEC_REGIONS;
  } catch (error) {
    console.error('❌ Error loading regions data:', error);
    // Fallback: Use empty array and show error to user
    QUEBEC_REGIONS = [];
    throw error;
  }
}

/**
* Initialize regions data - call this before using any region functions
* @returns {Promise<Array>} Promise that resolves to regions array
*/
async function initializeRegions() {
  if (QUEBEC_REGIONS.length === 0) {
    await loadRegionsData();
  }
  return QUEBEC_REGIONS;
}

// Utility Functions
const RegionUtils = {
  /**
  * Initialize regions if not already loaded
  * @returns {Promise<void>}
  */
  ensureRegionsLoaded: async function() {
    if (QUEBEC_REGIONS.length === 0) {
      await initializeRegions();
    }
  },
  
  /**
  * Get all region names for autocomplete
  * @returns {Array} Array of region names
  */
  getAllRegionNames: function() {
    return QUEBEC_REGIONS.map(region => region.name);
  },
  
  /**
  * Find region by name (case insensitive)
  * @param {string} name - Region name to search for
  * @returns {Object|null} Region object or null if not found
  */
  findRegionByName: function(name) {
    const normalizedName = this.normalizeString(name);
    return QUEBEC_REGIONS.find(region => 
      this.normalizeString(region.name) === normalizedName
    ) || null;
  },
  
  /**
  * Get region by ID
  * @param {string} id - Region ID
  * @returns {Object|null} Region object or null if not found
  */
  getRegionById: function(id) {
    return QUEBEC_REGIONS.find(region => region.id === id) || null;
  },
  
  /**
  * Calculate distance between two regions
  * @param {Object} region1 - First region
  * @param {Object} region2 - Second region
  * @returns {number} Distance in kilometers
  */
  calculateDistance: function(region1, region2) {
    const [lat1, lon1] = region1.coordinates;
    const [lat2, lon2] = region2.coordinates;
    
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return Math.round(R * c);
  },
  
  /**
  * Calculate direction from one region to another
  * @param {Object} fromRegion - Starting region
  * @param {Object} toRegion - Target region
  * @returns {string} Direction (N, NE, E, SE, S, SW, W, NW)
  */
  calculateDirection: function(fromRegion, toRegion) {
    const [lat1, lon1] = fromRegion.coordinates;
    const [lat2, lon2] = toRegion.coordinates;
    
    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;
    
    const angle = Math.atan2(dLon, dLat) * 180 / Math.PI;
    const normalizedAngle = (angle + 360) % 360;
    
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(normalizedAngle / 45) % 8;
    
    return directions[index];
  },
  
  /**
  * Compare population sizes
  * @param {Object} region1 - First region
  * @param {Object} region2 - Second region
  * @returns {string} Comparison result
  */
  comparePopulation: function(region1, region2) {
    const diff = region2.population - region1.population;
    const percentage = Math.abs(diff) / region1.population * 100;
    
    if (percentage < 10) return "similaire";
    if (diff > 0) return "plus peuplée";
    return "moins peuplée";
  },
  
  /**
  * Get random region for daily puzzle
  * @param {Date} date - Date for deterministic selection
  * @returns {Object} Selected region
  */
  getDailyRegion: function(date = new Date()) {
    const daysSinceEpoch = Math.floor(date.getTime() / (1000 * 60 * 60 * 24));
    const index = daysSinceEpoch % QUEBEC_REGIONS.length;
    return QUEBEC_REGIONS[index];
  },
  
  /**
  * Normalize string for comparison (remove accents, lowercase, trim)
  * @param {string} str - String to normalize
  * @returns {string} Normalized string
  */
  normalizeString: function(str) {
    return str.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  },
  
  /**
  * Convert degrees to radians
  * @param {number} degrees - Degrees to convert
  * @returns {number} Radians
  */
  toRadians: function(degrees) {
    return degrees * (Math.PI / 180);
  },
  
  /**
  * Get direction arrow for display
  * @param {string} direction - Direction string
  * @returns {string} Arrow character
  */
  getDirectionArrow: function(direction) {
    const arrows = {
      'N' : '⬆️',
      'NE': '↗️',
      'E' : '➡️',
      'SE': '↘️',
      'S' : '⬇️',
      'SW': '↙️',
      'W' : '⬅️',
      'NW': '↖️'
    };
    return arrows[direction] || '❓';
  }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { QUEBEC_REGIONS, RegionUtils, loadRegionsData, initializeRegions };
} else if (typeof window !== 'undefined') {
  // Make functions available globally for browser use
  window.loadRegionsData = loadRegionsData;
  window.initializeRegions = initializeRegions;
}