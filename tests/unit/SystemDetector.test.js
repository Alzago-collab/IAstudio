const SystemDetector = require('../../src/system/SystemDetector');

describe('SystemDetector', () => {
  let detector;

  beforeEach(() => {
    detector = new SystemDetector();
  });

  describe('detectRAM', () => {
    it('should return RAM information', () => {
      const ram = detector.detectRAM();
      
      expect(ram).toHaveProperty('total');
      expect(ram).toHaveProperty('free');
      expect(ram).toHaveProperty('used');
      expect(ram).toHaveProperty('usedPercent');
      expect(ram.total).toBeGreaterThan(0);
      expect(ram.free).toBeGreaterThan(0);
    });

    it('should calculate percentages correctly', () => {
      const ram = detector.detectRAM();
      
      expect(ram.usedPercent).toBeGreaterThanOrEqual(0);
      expect(ram.usedPercent).toBeLessThanOrEqual(100);
    });
  });

  describe('detectCPU', () => {
    it('should return CPU information', () => {
      const cpu = detector.detectCPU();
      
      expect(cpu).toHaveProperty('model');
      expect(cpu).toHaveProperty('cores');
      expect(cpu).toHaveProperty('arch');
      expect(cpu.cores).toBeGreaterThan(0);
    });
  });

  describe('getRecommendedMode', () => {
    it('should return ultra-light for < 8GB', () => {
      const mode = detector.getRecommendedMode({
        ram: { freeGB: 6 }
      });
      expect(mode).toBe('ultra-light');
    });

    it('should return balanced for 8-16GB', () => {
      const mode = detector.getRecommendedMode({
        ram: { freeGB: 12 }
      });
      expect(mode).toBe('balanced');
    });

    it('should return performance for 16-32GB', () => {
      const mode = detector.getRecommendedMode({
        ram: { freeGB: 24 }
      });
      expect(mode).toBe('performance');
    });

    it('should return beast for > 32GB', () => {
      const mode = detector.getRecommendedMode({
        ram: { freeGB: 48 }
      });
      expect(mode).toBe('beast');
    });
  });
});
