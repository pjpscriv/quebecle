import { RegionService } from '../ts/regions';
import { Region } from '../ts/types';

// Mock Region data for testing
const mockRegion: Region = {
  id: '1',
  name: 'Test Region',
  coordinates: [45.0, -73.0],
  area: 10000,
  population: 500000
};
const mockRegions: Region[] = [
  { ...mockRegion, id: '1' },
  { ...mockRegion, id: '2' },
  { ...mockRegion, id: '3' },
  { ...mockRegion, id: '4' },
  { ...mockRegion, id: '5' },
  { ...mockRegion, id: '6' },
  { ...mockRegion, id: '7' },
  { ...mockRegion, id: '8' },
  { ...mockRegion, id: '9' },
  { ...mockRegion, id: '10' },
  { ...mockRegion, id: '11' },
  { ...mockRegion, id: '12' },
  { ...mockRegion, id: '13' },
  { ...mockRegion, id: '14' },
  { ...mockRegion, id: '15' },
  { ...mockRegion, id: '16' },
  { ...mockRegion, id: '17' },
];

// Create a testable version of RegionService that doesn't need to load from file
class TestableRegionService extends RegionService {
  constructor(regions: Region[] = []) {
    super();
    // Access private regions property using bracket notation
    (this as any).regions = regions;
  }

  public getRegionsCount(): number {
    return (this as any).regions.length;
  }

  public getAllRegions(): Region[] {
    return [...(this as any).regions];
  }
}

describe('RegionService.getDailyRegion', () => {
  let regionService: TestableRegionService;

  beforeEach(() => {
    regionService = new TestableRegionService(mockRegions);
  });

  describe('Deterministic behavior', () => {
    it('should return the same region for the same date', () => {
      const testDate = new Date('2024-10-13');
      
      const region1 = regionService.getDailyRegion(testDate);
      const region2 = regionService.getDailyRegion(testDate);
      
      expect(region1.id).toBe(region2.id);
      expect(region1.name).toBe(region2.name);
    });

    it('should be consistent across multiple calls with the same date', () => {
      const testDate = new Date('2024-01-01');
      const regions: Region[] = [];
      
      // Call multiple times with the same date
      for (let i = 0; i < 10; i++) {
        regions.push(regionService.getDailyRegion(testDate));
      }
      
      // All should be the same
      const firstRegion = regions[0];
      regions.forEach(region => {
        expect(region.id).toBe(firstRegion.id);
        expect(region.name).toBe(firstRegion.name);
      });
    });

    it('should return predictable results for specific dates', () => {
      // Test a few specific dates to ensure they always return the same region
      const testCases = [
        new Date('2024-01-01'),
        new Date('2024-06-15'),
        new Date('2024-12-25'),
        new Date('2025-10-13'), // Current date from context
      ];

      testCases.forEach(date => {
        const region1 = regionService.getDailyRegion(date);
        const region2 = regionService.getDailyRegion(date);
        
        expect(region1.id).toBe(region2.id);
      });
    });
  });

  describe('Date variation', () => {
    it('should cycle through available regions over time', () => {
      const regionCounts: Record<string, number> = {};
      const startDate = new Date('2024-01-01');

      // Test 100 days to get a good distribution sample
      for (let i = 0; i < 100; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        
        const region = regionService.getDailyRegion(date);
        regionCounts[region.id] = (regionCounts[region.id] || 0) + 1;
      }

      // Should use multiple regions (though distribution may not be perfectly even)
      const usedRegions = Object.keys(regionCounts).length;
      expect(usedRegions).toEqual(mockRegions.length); // Ideally all regions used

      // Each region should appear at least once in 100 days (statistically likely)
      Object.values(regionCounts).forEach(count => {
        expect(count).toBeGreaterThan(0);
      });
    });
  });

  describe('Date variation (January 2024)', () => {
    [
      { date: '2024-01-01', expectedId: '14' },
      { date: '2024-01-02', expectedId: '12' },
      { date: '2024-01-03', expectedId: '3' },
      { date: '2024-01-04', expectedId: '16' },
      { date: '2024-01-05', expectedId: '4' },
      { date: '2024-01-06', expectedId: '10' },
      { date: '2024-01-07', expectedId: '9' },
      { date: '2024-01-08', expectedId: '8' },
      { date: '2024-01-09', expectedId: '6' },
      { date: '2024-01-10', expectedId: '17' },
      { date: '2024-01-11', expectedId: '13' },
      { date: '2024-01-12', expectedId: '2' },
      { date: '2024-01-13', expectedId: '1' },
      { date: '2024-01-14', expectedId: '14' },
      { date: '2024-01-15', expectedId: '11' },
      { date: '2024-01-16', expectedId: '15' },
      { date: '2024-01-17', expectedId: '12' },
      { date: '2024-01-18', expectedId: '5' },
      { date: '2024-01-19', expectedId: '3' },
      { date: '2024-01-20', expectedId: '7' },
      { date: '2024-01-21', expectedId: '6' },
      { date: '2024-01-22', expectedId: '3' },
      { date: '2024-01-23', expectedId: '9' },
      { date: '2024-01-24', expectedId: '7' },
      { date: '2024-01-25', expectedId: '11' },
      { date: '2024-01-26', expectedId: '10' },
      { date: '2024-01-27', expectedId: '1' },
      { date: '2024-01-28', expectedId: '14' },
      { date: '2024-01-29', expectedId: '17' },
      { date: '2024-01-30', expectedId: '12' },
      { date: '2024-01-31', expectedId: '4' },
    ].forEach(({ date, expectedId }) => {
      it(`for date ${date}, it should return ID ${expectedId}`, () => {
        const testDate = new Date(date);
        const region = regionService.getDailyRegion(testDate);
        expect(region.id).toBe(expectedId);
      });
    });
  });

  describe('Edge cases', () => {
    it('should handle epoch date (1970-01-01)', () => {
      const epochDate = new Date(0);
      const region = regionService.getDailyRegion(epochDate);
      
      expect(region).toBeDefined();
      expect(typeof region.id).toBe('string');
      expect(typeof region.name).toBe('string');
    });

    it('should handle future dates', () => {
      const futureDate = new Date('2030-12-31');
      const region = regionService.getDailyRegion(futureDate);
      
      expect(region).toBeDefined();
      expect(typeof region.id).toBe('string');
      expect(typeof region.name).toBe('string');
    });

    it('should handle leap year dates', () => {
      const leapDate = new Date('2024-02-29');
      const region = regionService.getDailyRegion(leapDate);
      
      expect(region).toBeDefined();
      expect(typeof region.id).toBe('string');
      expect(typeof region.name).toBe('string');
    });

    it('should handle very large future dates', () => {
      const farFutureDate = new Date('2100-01-01');
      const region = regionService.getDailyRegion(farFutureDate);
      
      expect(region).toBeDefined();
      expect(mockRegions.map(r => r.id)).toContain(region.id);
    });

    it('should use default date when no date is provided', () => {
      const region1 = regionService.getDailyRegion();
      const region2 = regionService.getDailyRegion(new Date());
      
      // Should be the same since both use current date
      // (might fail if called across midnight, but very unlikely in tests)
      expect(region1.id).toBe(region2.id);
    });
  });

  describe('Hash function behavior', () => {
    it('should generate consistent hash for same input', () => {
      const date = new Date('2024-10-13');
      
      // The hash calculation should be deterministic
      const region1 = regionService.getDailyRegion(date);
      const region2 = regionService.getDailyRegion(date);
      
      expect(region1.id).toBe(region2.id);
    });

    it('should handle modulo operation correctly', () => {
      // Test that the modulo operation always returns valid indices
      const dates = [];
      for (let i = 0; i < 50; i++) {
        const date = new Date('2024-01-01');
        date.setDate(date.getDate() + i);
        dates.push(date);
      }

      dates.forEach(date => {
        const region = regionService.getDailyRegion(date);
        const regionIndex = mockRegions.findIndex(r => r.id === region.id);
        
        expect(regionIndex).toBeGreaterThanOrEqual(0);
        expect(regionIndex).toBeLessThan(mockRegions.length);
      });
    });
  });
});