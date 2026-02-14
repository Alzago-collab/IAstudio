import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

// Mock os module
vi.mock('os', () => ({
  default: {
    totalmem: () => 16 * 1024 ** 3, // 16 GB
    freemem: () => 8 * 1024 ** 3,   // 8 GB free
  },
}));

const ModelCache = require('../src/system/ModelCache');

describe('ModelCache', () => {
  let cache;

  beforeEach(() => {
    cache = new ModelCache({
      maxWarmSize: 2,
      ramThreshold: 0.90,
      checkInterval: 1000,
    });
  });

  afterEach(() => {
    if (cache) {
      cache.destroy();
    }
  });

  describe('HOT model management', () => {
    it('should set a HOT model', async () => {
      await cache.setHot('llama3.2:3b');
      
      expect(cache.hotModel).toBe('llama3.2:3b');
      expect(cache.getStatus('llama3.2:3b')).toBe('hot');
    });

    it('should not add HOT model to WARM', async () => {
      await cache.setHot('llama3.2:3b');
      await cache.addToWarm('llama3.2:3b');
      
      expect(cache.warmModels.has('llama3.2:3b')).toBe(false);
      expect(cache.getStatus('llama3.2:3b')).toBe('hot');
    });

    it('should replace previous HOT model', async () => {
      await cache.setHot('llama3.2:3b');
      await cache.setHot('mistral:7b');
      
      expect(cache.hotModel).toBe('mistral:7b');
      expect(cache.getStatus('mistral:7b')).toBe('hot');
    });

    it('should clear HOT model with null', async () => {
      await cache.setHot('llama3.2:3b');
      await cache.setHot(null);
      
      expect(cache.hotModel).toBe(null);
    });
  });

  describe('WARM cache management', () => {
    it('should add model to WARM cache', async () => {
      await cache.addToWarm('mistral:7b');
      
      expect(cache.warmModels.has('mistral:7b')).toBe(true);
      expect(cache.getStatus('mistral:7b')).toBe('warm');
    });

    it('should track cache hits', async () => {
      await cache.addToWarm('mistral:7b'); // Miss
      await cache.addToWarm('mistral:7b'); // Hit
      
      expect(cache.stats.hits).toBe(1);
      expect(cache.stats.misses).toBe(1);
    });

    it('should respect maxWarmSize limit', async () => {
      await cache.addToWarm('model1');
      await cache.addToWarm('model2');
      await cache.addToWarm('model3'); // Should evict model1
      
      expect(cache.warmModels.size).toBe(2);
      expect(cache.warmModels.has('model1')).toBe(false);
      expect(cache.warmModels.has('model2')).toBe(true);
      expect(cache.warmModels.has('model3')).toBe(true);
    });

    it('should evict LRU model when cache is full', async () => {
      await cache.addToWarm('model1');
      await new Promise(resolve => setTimeout(resolve, 10));
      await cache.addToWarm('model2');
      await new Promise(resolve => setTimeout(resolve, 10));
      
      // Access model1 to make it recently used
      await cache.addToWarm('model1');
      
      // Add model3, should evict model2 (LRU)
      await cache.addToWarm('model3');
      
      expect(cache.warmModels.has('model2')).toBe(false);
      expect(cache.warmModels.has('model1')).toBe(true);
      expect(cache.warmModels.has('model3')).toBe(true);
    });
  });

  describe('COLD model management', () => {
    it('should track COLD models', async () => {
      cache.coldModels.add('unused-model');
      
      expect(cache.getStatus('unused-model')).toBe('cold');
    });

    it('should move evicted models to COLD', async () => {
      await cache.addToWarm('model1');
      await cache.addToWarm('model2');
      await cache.addToWarm('model3'); // Evicts model1
      
      expect(cache.coldModels.has('model1')).toBe(true);
      expect(cache.getStatus('model1')).toBe('cold');
    });
  });

  describe('Status tracking', () => {
    it('should return correct status for each model', async () => {
      await cache.setHot('hot-model');
      await cache.addToWarm('warm-model');
      cache.coldModels.add('cold-model');
      
      expect(cache.getStatus('hot-model')).toBe('hot');
      expect(cache.getStatus('warm-model')).toBe('warm');
      expect(cache.getStatus('cold-model')).toBe('cold');
      expect(cache.getStatus('unknown-model')).toBe('cold');
    });

    it('should return all statuses', async () => {
      await cache.setHot('hot-model');
      await cache.addToWarm('warm-model1');
      await cache.addToWarm('warm-model2');
      cache.coldModels.add('cold-model');
      
      const statuses = cache.getAllStatuses();
      
      expect(statuses['hot-model']).toBe('hot');
      expect(statuses['warm-model1']).toBe('warm');
      expect(statuses['warm-model2']).toBe('warm');
      expect(statuses['cold-model']).toBe('cold');
    });
  });

  describe('Statistics', () => {
    it('should track hits and misses', async () => {
      await cache.addToWarm('model1'); // Miss
      await cache.addToWarm('model1'); // Hit
      await cache.addToWarm('model2'); // Miss
      
      expect(cache.stats.hits).toBe(1);
      expect(cache.stats.misses).toBe(2);
    });

    it('should track evictions', async () => {
      await cache.addToWarm('model1');
      await cache.addToWarm('model2');
      await cache.addToWarm('model3'); // Eviction
      
      expect(cache.stats.evictions).toBe(1);
    });

    it('should calculate hit rate', () => {
      cache.stats.hits = 7;
      cache.stats.misses = 3;
      
      const stats = cache.getStats();
      
      expect(stats.hitRate).toBe(0.7);
    });

    it('should reset stats', async () => {
      await cache.addToWarm('model1');
      await cache.addToWarm('model2');
      
      cache.resetStats();
      
      expect(cache.stats.hits).toBe(0);
      expect(cache.stats.misses).toBe(0);
      expect(cache.stats.evictions).toBe(0);
      expect(cache.stats.totalLoads).toBe(0);
    });
  });

  describe('RAM monitoring', () => {
    it('should start monitoring', () => {
      cache.startMonitoring();
      
      expect(cache.ramMonitor).not.toBe(null);
      
      cache.stopMonitoring();
    });

    it('should stop monitoring', () => {
      cache.startMonitoring();
      cache.stopMonitoring();
      
      expect(cache.ramMonitor).toBe(null);
    });

    it('should not start multiple monitors', () => {
      cache.startMonitoring();
      const firstMonitor = cache.ramMonitor;
      
      cache.startMonitoring();
      const secondMonitor = cache.ramMonitor;
      
      expect(firstMonitor).toBe(secondMonitor);
      
      cache.stopMonitoring();
    });
  });

  describe('Cleanup', () => {
    it('should clean up on destroy', async () => {
      await cache.setHot('hot-model');
      await cache.addToWarm('warm-model');
      cache.coldModels.add('cold-model');
      cache.startMonitoring();
      
      cache.destroy();
      
      expect(cache.hotModel).toBe(null);
      expect(cache.warmModels.size).toBe(0);
      expect(cache.coldModels.size).toBe(0);
      expect(cache.ramMonitor).toBe(null);
    });
  });
});
