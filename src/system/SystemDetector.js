const os = require('os');
const { execSync } = require('child_process');

class SystemDetector {
  /**
   * Detect RAM information
   */
  detectRAM() {
    const total = os.totalmem();
    const free = os.freemem();
    const used = total - free;

    return {
      total,
      free,
      used,
      usedPercent: Math.round((used / total) * 100),
      totalGB: Math.round(total / (1024 ** 3) * 10) / 10,
      freeGB: Math.round(free / (1024 ** 3) * 10) / 10,
      usedGB: Math.round(used / (1024 ** 3) * 10) / 10,
    };
  }

  /**
   * Detect CPU information
   */
  detectCPU() {
    const cpus = os.cpus();
    return {
      model: cpus[0].model,
      cores: cpus.length,
      speed: cpus[0].speed,
      arch: os.arch(),
    };
  }

  /**
   * Detect platform
   */
  detectPlatform() {
    return {
      platform: os.platform(), // darwin, win32, linux
      type: os.type(),
      release: os.release(),
      arch: os.arch(),
    };
  }

  /**
   * Detect disk space (simplified)
   */
  detectDiskSpace() {
    try {
      const platform = os.platform();
      let output;

      if (platform === 'darwin' || platform === 'linux') {
        output = execSync('df -k /', { encoding: 'utf-8' });
        const lines = output.trim().split('\n');
        const parts = lines[1].split(/\s+/);
        
        const total = parseInt(parts[1]) * 1024;
        const used = parseInt(parts[2]) * 1024;
        const free = parseInt(parts[3]) * 1024;

        return {
          total,
          used,
          free,
          totalGB: Math.round(total / (1024 ** 3)),
          freeGB: Math.round(free / (1024 ** 3)),
        };
      } else if (platform === 'win32') {
        // Windows
        output = execSync('wmic logicaldisk get size,freespace,caption', { encoding: 'utf-8' });
        const lines = output.trim().split('\n').slice(1);
        
        // Parse first drive
        const parts = lines[0].trim().split(/\s+/);
        const free = parseInt(parts[1]);
        const total = parseInt(parts[2]);

        return {
          total,
          free,
          used: total - free,
          totalGB: Math.round(total / (1024 ** 3)),
          freeGB: Math.round(free / (1024 ** 3)),
        };
      }
    } catch (error) {
      console.error('Failed to detect disk space:', error.message);
      return null;
    }
  }

  /**
   * Get recommended mode based on system resources
   */
  getRecommendedMode(systemInfo) {
    if (!systemInfo || !systemInfo.ram) return 'unknown';

    const freeGB = systemInfo.ram.freeGB;

    if (freeGB < 8) return 'ultra-light';
    if (freeGB < 16) return 'balanced';
    if (freeGB < 32) return 'performance';
    return 'beast';
  }

  /**
   * Get all system information
   */
  getAllInfo() {
    return {
      ram: this.detectRAM(),
      cpu: this.detectCPU(),
      platform: this.detectPlatform(),
      disk: this.detectDiskSpace(),
      hostname: os.hostname(),
      uptime: os.uptime(),
    };
  }

  /**
   * Get recommended max models
   */
  getRecommendedMaxModels(ramGB) {
    if (ramGB < 8) return 1;
    if (ramGB < 16) return 2;
    if (ramGB < 32) return 3;
    return 4;
  }
}

module.exports = SystemDetector;
