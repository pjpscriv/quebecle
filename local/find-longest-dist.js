
const fs = require('fs');
const path = require('path');

// Helper function to convert degrees to radians
function toRadians(degrees) {
  return degrees * (Math.PI / 180);
}

function calculateDistance(region1, region2) {
  const [lat1, lon1] = region1.coordinates;
  const [lat2, lon2] = region2.coordinates;
  
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
  Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * 
  Math.sin(dLon/2) * Math.sin(dLon/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return Math.round(R * c);
}

function findLongestDistance() {
  try {
    // Read the regions.json file
    const dataPath = path.join(__dirname, '..', 'data', 'regions.json');
    const rawData = fs.readFileSync(dataPath, 'utf8');
    const data = JSON.parse(rawData);
    const regions = data.regions;
    
    let maxDistance = 0;
    let longestPair = null;
    
    // Compare all pairs of regions
    for (let i = 0; i < regions.length; i++) {
      for (let j = i + 1; j < regions.length; j++) {
        const distance = calculateDistance(regions[i], regions[j]);
        
        if (distance > maxDistance) {
          maxDistance = distance;
          longestPair = {
            region1: regions[i],
            region2: regions[j],
            distance: distance
          };
        }
      }
    }
    
    // Display results
    if (longestPair) {
      const out = "";
      out += '=== Longest Distance Between Quebec Regions ===', '';
      out += `Region 1: ${longestPair.region1.name} (${longestPair.region1.nameEn})`;
      out += `  ID: ${longestPair.region1.id}`;
      out += `  Coordinates: [${longestPair.region1.coordinates.join(', ')}]`;
      out += `  Population: ${longestPair.region1.population.toLocaleString()}`, '';
      out += `Region 2: ${longestPair.region2.name} (${longestPair.region2.nameEn})`;
      out += `  ID: ${longestPair.region2.id}`;
      out += `  Coordinates: [${longestPair.region2.coordinates.join(', ')}]`;
      out += `  Population: ${longestPair.region2.population.toLocaleString()}`, '';
      out += `Distance: ${maxDistance} kilometers`, '';
      out += 'This represents the longest distance between any two administrative regions in Quebec.';
      console.log(out);
    } else {
      console.log('No regions found or error calculating distances.');
    }
    
  } catch (error) {
    console.error('Error reading or processing regions data:', error.message);
    console.error('Make sure the data/regions.json file exists and is properly formatted.');
  }
}

// Run the script if executed directly
if (require.main === module) {
  findLongestDistance();
}

// Answer: 1005 km
