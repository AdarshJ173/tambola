import type {
  AdaptiveChanges,
  EnvironmentalData,
  SerenitySettings,
} from '@/types/tambola';

/**
 * Adaptive Serenity Mode - AI-powered environment adaptation
 * Uses device sensors to create optimal calm gaming environment
 */
export class SerenityMode {
  private settings: SerenitySettings = {
    enabled: false,
    adaptationLevel: 'subtle',
    sensors: {
      ambientLight: false,
      microphone: false,
      camera: false,
    },
  };

  private environmentalData: EnvironmentalData[] = [];
  private adaptationInterval: NodeJS.Timeout | null = null;
  private sensorStreams: {
    lightSensor?: AmbientLightSensor;
    audioContext?: AudioContext;
    mediaStream?: MediaStream;
  } = {};

  private currentAdaptations: AdaptiveChanges = {};
  private baselineData: EnvironmentalData | null = null;

  constructor() {
    this.loadSettings();
  }

  /**
   * Enable Serenity Mode with sensor permissions
   */
  public async enable(): Promise<void> {
    if (!this.checkBrowserSupport()) {
      console.warn('Serenity Mode requires modern browser features');
      return;
    }

    try {
      // Request permissions and initialize sensors
      await this.requestPermissions();
      await this.initializeSensors();

      this.settings.enabled = true;
      this.startEnvironmentalMonitoring();
      this.showSerenityIndicator();
      this.saveSettings();

      console.log('🧘 Serenity Mode activated - Environment adaptation enabled');
    } catch (error) {
      console.error('Failed to enable Serenity Mode:', error);
      this.settings.enabled = false;
    }
  }

  /**
   * Disable Serenity Mode and restore defaults
   */
  public disable(): void {
    this.settings.enabled = false;
    this.stopEnvironmentalMonitoring();
    this.cleanupSensors();
    this.resetAdaptations();
    this.hideSerenityIndicator();
    this.saveSettings();
  }

  /**
   * Check if browser supports required APIs
   */
  private checkBrowserSupport(): boolean {
    const hasBasicSupport = typeof window !== 'undefined';
    const hasMediaDevices = 'mediaDevices' in navigator;
    const hasPermissions = 'permissions' in navigator;

    return hasBasicSupport && hasMediaDevices && hasPermissions;
  }

  /**
   * Request necessary permissions for sensors
   */
  private async requestPermissions(): Promise<void> {
    const permissions = [];

    // Microphone for noise level detection
    if (this.settings.sensors.microphone) {
      try {
        const micPermission = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        if (micPermission.state === 'granted' || micPermission.state === 'prompt') {
          permissions.push('microphone');
        }
      } catch (error) {
        console.warn('Microphone permission check failed:', error);
      }
    }

    // Camera for heart rate detection (if supported)
    if (this.settings.sensors.camera) {
      try {
        const cameraPermission = await navigator.permissions.query({ name: 'camera' as PermissionName });
        if (cameraPermission.state === 'granted' || cameraPermission.state === 'prompt') {
          permissions.push('camera');
        }
      } catch (error) {
        console.warn('Camera permission check failed:', error);
      }
    }

    // Request media access if permissions look good
    if (permissions.length > 0) {
      try {
        const constraints: MediaStreamConstraints = {
          audio: permissions.includes('microphone'),
          video: permissions.includes('camera')
            ? {
                width: { ideal: 320 },
                height: { ideal: 240 },
                facingMode: 'user',
              }
            : false,
        };

        this.sensorStreams.mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (error) {
        console.warn('Media access denied:', error);
      }
    }
  }

  /**
   * Initialize available sensors
   */
  private async initializeSensors(): Promise<void> {
    // Ambient Light Sensor (if supported)
    if (this.settings.sensors.ambientLight && 'AmbientLightSensor' in window) {
      try {
        const lightSensor = new (window as any).AmbientLightSensor({ frequency: 1 });
        lightSensor.addEventListener('reading', () => {
          this.recordEnvironmentalData({
            ambientLight: lightSensor.illuminance,
            timestamp: new Date(),
          });
        });
        lightSensor.start();
        this.sensorStreams.lightSensor = lightSensor;
      } catch (error) {
        console.warn('Ambient Light Sensor initialization failed:', error);
      }
    }

    // Audio Context for noise level detection
    if (this.settings.sensors.microphone && this.sensorStreams.mediaStream) {
      try {
        this.sensorStreams.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const source = this.sensorStreams.audioContext.createMediaStreamSource(this.sensorStreams.mediaStream);
        const analyser = this.sensorStreams.audioContext.createAnalyser();

        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.8;
        source.connect(analyser);

        // Monitor noise levels
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const measureNoise = () => {
          if (!this.settings.enabled) {
            return;
          }

          analyser.getByteFrequencyData(dataArray);

          // Calculate average amplitude (rough decibel approximation)
          const average = dataArray.reduce((sum, value) => sum + value, 0) / bufferLength;
          const decibels = 20 * Math.log10(average / 255) + 60; // Rough conversion

          this.recordEnvironmentalData({
            noiseLevel: Math.max(0, decibels),
            timestamp: new Date(),
          });

          requestAnimationFrame(measureNoise);
        };

        measureNoise();
      } catch (error) {
        console.warn('Audio context initialization failed:', error);
      }
    }

    // Heart rate detection from camera (experimental)
    if (this.settings.sensors.camera && this.sensorStreams.mediaStream) {
      this.initializeHeartRateDetection();
    }
  }

  /**
   * Initialize heart rate detection via camera (experimental)
   */
  private initializeHeartRateDetection(): void {
    // This is a simplified implementation
    // In production, you'd use more sophisticated computer vision libraries
    try {
      const video = document.createElement('video');
      video.srcObject = this.sensorStreams.mediaStream!;
      video.play();

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      let lastReadTime = Date.now();
      const measurements: number[] = [];

      const detectPulse = () => {
        if (!this.settings.enabled || !ctx) {
          return;
        }

        const now = Date.now();
        if (now - lastReadTime < 1000) { // Sample once per second
          requestAnimationFrame(detectPulse);
          return;
        }

        lastReadTime = now;

        // Basic pulse detection via color changes in face region
        canvas.width = video.videoWidth || 320;
        canvas.height = video.videoHeight || 240;

        ctx.drawImage(video, 0, 0);

        // Sample center region (where face might be)
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const sampleSize = 50;

        const imageData = ctx.getImageData(
          centerX - sampleSize / 2,
          centerY - sampleSize / 2,
          sampleSize,
          sampleSize,
        );

        // Calculate average red channel intensity (blood flow indicator)
        let redSum = 0;
        for (let i = 0; i < imageData.data.length; i += 4) {
          redSum += imageData.data[i]; // Red channel
        }
        const avgRed = redSum / (imageData.data.length / 4);

        measurements.push(avgRed);

        // Keep last 60 measurements (1 minute at 1Hz)
        if (measurements.length > 60) {
          measurements.shift();
        }

        // Estimate heart rate from measurements (very basic)
        if (measurements.length >= 10) {
          const heartRate = this.estimateHeartRate(measurements);
          if (heartRate > 50 && heartRate < 150) { // Reasonable range
            this.recordEnvironmentalData({
              heartRate,
              timestamp: new Date(),
            });
          }
        }

        requestAnimationFrame(detectPulse);
      };

      video.addEventListener('loadedmetadata', detectPulse);
    } catch (error) {
      console.warn('Heart rate detection initialization failed:', error);
    }
  }

  /**
   * Estimate heart rate from color intensity measurements
   */
  private estimateHeartRate(measurements: number[]): number {
    // Simple peak detection algorithm
    const peaks: number[] = [];

    for (let i = 1; i < measurements.length - 1; i++) {
      if (measurements[i] > measurements[i - 1] && measurements[i] > measurements[i + 1]) {
        peaks.push(i);
      }
    }

    if (peaks.length < 2) {
      return 0;
    }

    // Calculate average interval between peaks
    const intervals = [];
    for (let i = 1; i < peaks.length; i++) {
      intervals.push(peaks[i] - peaks[i - 1]);
    }

    const avgInterval = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;

    // Convert to BPM (assuming 1Hz sampling)
    return Math.round(60 / avgInterval);
  }

  /**
   * Record environmental data point
   */
  private recordEnvironmentalData(data: EnvironmentalData): void {
    this.environmentalData.push(data);

    // Keep only last 100 data points
    if (this.environmentalData.length > 100) {
      this.environmentalData.shift();
    }

    // Set baseline if not established
    if (!this.baselineData && this.environmentalData.length >= 10) {
      this.baselineData = this.calculateBaseline();
    }

    // Trigger adaptation check
    this.checkForAdaptation();
  }

  /**
   * Calculate environmental baseline from initial readings
   */
  private calculateBaseline(): EnvironmentalData {
    const recent = this.environmentalData.slice(-10);

    const avgLight = recent
      .filter(d => d.ambientLight !== undefined)
      .reduce((sum, d) => sum + d.ambientLight!, 0) / recent.length || undefined;

    const avgNoise = recent
      .filter(d => d.noiseLevel !== undefined)
      .reduce((sum, d) => sum + d.noiseLevel!, 0) / recent.length || undefined;

    const avgHeartRate = recent
      .filter(d => d.heartRate !== undefined)
      .reduce((sum, d) => sum + d.heartRate!, 0) / recent.length || undefined;

    return {
      ambientLight: avgLight,
      noiseLevel: avgNoise,
      heartRate: avgHeartRate,
      timestamp: new Date(),
    };
  }

  /**
   * Check if adaptation is needed based on environmental changes
   */
  private checkForAdaptation(): void {
    if (!this.baselineData || this.environmentalData.length < 5) {
      return;
    }

    const recent = this.environmentalData.slice(-5);
    const adaptations: AdaptiveChanges = {};

    // Light-based adaptations
    if (this.baselineData.ambientLight !== undefined) {
      const avgRecentLight = recent
        .filter(d => d.ambientLight !== undefined)
        .reduce((sum, d) => sum + d.ambientLight!, 0) / recent.length;

      const lightDiff = avgRecentLight - this.baselineData.ambientLight;

      if (Math.abs(lightDiff) > 50) { // Significant light change
        if (lightDiff > 0) {
          // Brighter environment - reduce contrast
          adaptations.contrast = 0.9;
          adaptations.colorPalette = {
            primary: '#7c3aed',
            accent: '#a855f7',
            background: '#fafafa',
          };
        } else {
          // Darker environment - increase contrast
          adaptations.contrast = 1.2;
          adaptations.colorPalette = {
            primary: '#6d28d9',
            accent: '#8b5cf6',
            background: '#f8fafc',
          };
        }
      }
    }

    // Noise-based adaptations
    if (this.baselineData.noiseLevel !== undefined) {
      const avgRecentNoise = recent
        .filter(d => d.noiseLevel !== undefined)
        .reduce((sum, d) => sum + d.noiseLevel!, 0) / recent.length;

      if (avgRecentNoise > 60) { // High noise environment
        adaptations.animationSpeed = 0.7; // Slower animations
        adaptations.blur = true; // Softer edges
      }
    }

    // Heart rate-based adaptations
    if (this.baselineData.heartRate !== undefined) {
      const avgRecentHR = recent
        .filter(d => d.heartRate !== undefined)
        .reduce((sum, d) => sum + d.heartRate!, 0) / recent.length;

      if (avgRecentHR > this.baselineData.heartRate + 10) { // Elevated heart rate
        adaptations.animationSpeed = 0.5; // Much slower animations
        adaptations.colorPalette = {
          primary: '#10b981', // Calming green
          accent: '#34d399',
          background: '#f0fdf4',
        };
      }
    }

    // Apply adaptations if significant changes detected
    if (Object.keys(adaptations).length > 0) {
      this.applyAdaptations(adaptations);
    }
  }

  /**
   * Apply visual adaptations to the interface
   */
  private applyAdaptations(adaptations: AdaptiveChanges): void {
    this.currentAdaptations = { ...this.currentAdaptations, ...adaptations };

    const root = document.documentElement;

    // Apply color palette changes
    if (adaptations.colorPalette) {
      root.style.setProperty('--serenity-primary', adaptations.colorPalette.primary);
      root.style.setProperty('--serenity-accent', adaptations.colorPalette.accent);
      root.style.setProperty('--serenity-background', adaptations.colorPalette.background);
    }

    // Apply animation speed changes
    if (adaptations.animationSpeed !== undefined) {
      root.style.setProperty('--serenity-animation-duration', `${1 / adaptations.animationSpeed}s`);
    }

    // Apply contrast changes
    if (adaptations.contrast !== undefined) {
      root.style.setProperty('--serenity-contrast', adaptations.contrast.toString());
    }

    // Apply blur effect
    if (adaptations.blur !== undefined) {
      root.style.setProperty('--serenity-blur', adaptations.blur ? '1px' : '0px');
    }

    console.log('🌊 Serenity adaptations applied:', adaptations);
  }

  /**
   * Reset all adaptations to default
   */
  private resetAdaptations(): void {
    const root = document.documentElement;
    root.style.removeProperty('--serenity-primary');
    root.style.removeProperty('--serenity-accent');
    root.style.removeProperty('--serenity-background');
    root.style.removeProperty('--serenity-animation-duration');
    root.style.removeProperty('--serenity-contrast');
    root.style.removeProperty('--serenity-blur');

    this.currentAdaptations = {};
  }

  /**
   * Start environmental monitoring loop
   */
  private startEnvironmentalMonitoring(): void {
    if (this.adaptationInterval) {
      clearInterval(this.adaptationInterval);
    }

    // Check for adaptations every 10 seconds
    this.adaptationInterval = setInterval(() => {
      if (this.settings.enabled) {
        this.checkForAdaptation();
      }
    }, 10000);
  }

  /**
   * Stop environmental monitoring
   */
  private stopEnvironmentalMonitoring(): void {
    if (this.adaptationInterval) {
      clearInterval(this.adaptationInterval);
      this.adaptationInterval = null;
    }
  }

  /**
   * Clean up sensor resources
   */
  private cleanupSensors(): void {
    // Stop light sensor
    if (this.sensorStreams.lightSensor) {
      this.sensorStreams.lightSensor.stop();
      this.sensorStreams.lightSensor = undefined;
    }

    // Stop audio context
    if (this.sensorStreams.audioContext) {
      this.sensorStreams.audioContext.close();
      this.sensorStreams.audioContext = undefined;
    }

    // Stop media stream
    if (this.sensorStreams.mediaStream) {
      this.sensorStreams.mediaStream.getTracks().forEach(track => track.stop());
      this.sensorStreams.mediaStream = undefined;
    }
  }

  /**
   * Show serenity mode indicator
   */
  private showSerenityIndicator(): void {
    const indicator = document.getElementById('serenity-indicator');
    if (indicator) {
      indicator.classList.remove('hidden');
    }
  }

  /**
   * Hide serenity mode indicator
   */
  private hideSerenityIndicator(): void {
    const indicator = document.getElementById('serenity-indicator');
    if (indicator) {
      indicator.classList.add('hidden');
    }
  }

  /**
   * Load settings from localStorage
   */
  private loadSettings(): void {
    try {
      const savedSettings = localStorage.getItem('tambola-settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed.serenityMode) {
          this.settings = { ...this.settings, ...parsed.serenityMode };
        }
      }
    } catch (error) {
      console.warn('Failed to load serenity settings:', error);
    }
  }

  /**
   * Save settings to localStorage
   */
  private saveSettings(): void {
    try {
      const currentSettings = JSON.parse(localStorage.getItem('tambola-settings') || '{}');
      currentSettings.serenityMode = this.settings;
      localStorage.setItem('tambola-settings', JSON.stringify(currentSettings));
    } catch (error) {
      console.warn('Failed to save serenity settings:', error);
    }
  }

  // Public API methods

  /**
   * Get current settings
   */
  public getSettings(): SerenitySettings {
    return { ...this.settings };
  }

  /**
   * Set adaptation level
   */
  public setAdaptationLevel(level: 'subtle' | 'moderate' | 'strong'): void {
    this.settings.adaptationLevel = level;
    this.saveSettings();
  }

  /**
   * Enable/disable specific sensors
   */
  public setSensorEnabled(sensor: keyof SerenitySettings['sensors'], enabled: boolean): void {
    this.settings.sensors[sensor] = enabled;
    this.saveSettings();
  }

  /**
   * Get environmental data summary
   */
  public getEnvironmentalSummary() {
    if (this.environmentalData.length === 0) {
      return null;
    }

    const recent = this.environmentalData.slice(-20);

    return {
      dataPoints: recent.length,
      averageLight: recent.filter(d => d.ambientLight).reduce((sum, d) => sum + d.ambientLight!, 0) / recent.length || null,
      averageNoise: recent.filter(d => d.noiseLevel).reduce((sum, d) => sum + d.noiseLevel!, 0) / recent.length || null,
      averageHeartRate: recent.filter(d => d.heartRate).reduce((sum, d) => sum + d.heartRate!, 0) / recent.length || null,
      currentAdaptations: this.currentAdaptations,
      baseline: this.baselineData,
    };
  }

  /**
   * Check if currently enabled
   */
  public isEnabled(): boolean {
    return this.settings.enabled;
  }

  /**
   * Get current adaptations
   */
  public getCurrentAdaptations(): AdaptiveChanges {
    return { ...this.currentAdaptations };
  }
}
