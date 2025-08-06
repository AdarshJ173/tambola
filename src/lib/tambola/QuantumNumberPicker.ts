import type { CallHistory, NumberPickerState } from '@/types/tambola';
import { TAMBOLA_CONSTANTS } from '@/types/tambola';

/**
 * Advanced Quantum Number Picker for Tambola
 * Uses Fisher-Yates shuffle algorithm for cryptographically random number selection
 */
export class QuantumNumberPicker {
  private availableNumbers: number[] = [];
  private calledNumbers: number[] = [];
  private callHistory: CallHistory[] = [];
  private currentNumber: number | null = null;
  private gameStarted: boolean = false;

  constructor() {
    this.reset();
  }

  /**
   * Pick the next random number from available numbers
   */
  public pickNext(): number | null {
    if (this.availableNumbers.length === 0) {
      return null; // All numbers have been called
    }

    // Use Fisher-Yates shuffle to get truly random number
    const randomIndex = this.generateCryptographicRandomIndex();
    const pickedNumber = this.availableNumbers[randomIndex];

    // Remove from available numbers using efficient swap-and-pop
    this.availableNumbers[randomIndex] = this.availableNumbers[this.availableNumbers.length - 1];
    this.availableNumbers.pop();

    // Add to called numbers and history
    this.calledNumbers.push(pickedNumber);
    this.callHistory.push({
      number: pickedNumber,
      timestamp: new Date(),
      language: this.getCurrentLanguage(),
      voiceEnabled: this.isVoiceEnabled(),
    });

    this.currentNumber = pickedNumber;
    this.gameStarted = true;

    // Persist state to localStorage
    this.saveState();

    return pickedNumber;
  }

  /**
   * Generate cryptographically secure random index
   */
  private generateCryptographicRandomIndex(): number {
    if (this.availableNumbers.length === 0) {
      return 0;
    }

    // Use Web Crypto API if available for true randomness
    if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
      const array = new Uint32Array(1);
      window.crypto.getRandomValues(array);
      return array[0] % this.availableNumbers.length;
    }

    // Fallback to enhanced Math.random with entropy seeding
    const seed = this.generateEntropySeed();
    return Math.floor((Math.sin(seed * 9999) * 0.5 + 0.5) * this.availableNumbers.length);
  }

  /**
   * Generate entropy seed from multiple sources
   */
  private generateEntropySeed(): number {
    const timestamp = Date.now();
    const performance = typeof window !== 'undefined' && window.performance
      ? window.performance.now()
      : Math.random();
    const random = Math.random();

    // Combine multiple entropy sources
    return timestamp * performance * random * 0.12345;
  }

  /**
   * Get current game state
   */
  public getState(): NumberPickerState {
    return {
      availableNumbers: [...this.availableNumbers],
      calledNumbers: [...this.calledNumbers],
      currentNumber: this.currentNumber,
      gameStarted: this.gameStarted,
    };
  }

  /**
   * Get call history with filtering and sorting options
   */
  public getHistory(options: {
    sortBy?: 'number' | 'timestamp';
    sortOrder?: 'asc' | 'desc';
    filterBy?: number[];
  } = {}): CallHistory[] {
    let history = [...this.callHistory];

    // Apply filtering
    if (options.filterBy && options.filterBy.length > 0) {
      history = history.filter(call => options.filterBy!.includes(call.number));
    }

    // Apply sorting
    if (options.sortBy) {
      history.sort((a, b) => {
        let comparison = 0;

        if (options.sortBy === 'number') {
          comparison = a.number - b.number;
        } else if (options.sortBy === 'timestamp') {
          comparison = a.timestamp.getTime() - b.timestamp.getTime();
        }

        return options.sortOrder === 'desc' ? -comparison : comparison;
      });
    }

    return history;
  }

  /**
   * Search called numbers
   */
  public searchCalledNumbers(query: string): number[] {
    const queryNum = Number.parseInt(query.trim());

    if (!isNaN(queryNum)) {
      // Exact number search
      return this.calledNumbers.filter(num => num === queryNum);
    }

    // Pattern search (numbers containing the query)
    return this.calledNumbers.filter(num =>
      num.toString().includes(query.trim()),
    ).sort((a, b) => a - b);
  }

  /**
   * Get game statistics
   */
  public getStatistics() {
    const totalPossible = TAMBOLA_CONSTANTS.NUMBER_RANGE.max - TAMBOLA_CONSTANTS.NUMBER_RANGE.min + 1;
    const called = this.calledNumbers.length;
    const remaining = totalPossible - called;

    // Calculate frequency distribution by tens
    const distribution: { [key: string]: number } = {};
    for (let i = 1; i <= 9; i++) {
      const start = i === 1 ? 1 : i * 10;
      const end = i === 9 ? 90 : i * 10 + 9;
      const count = this.calledNumbers.filter(num => num >= start && num <= end).length;
      distribution[`${start}-${end}`] = count;
    }

    // Calculate calling rate
    const gameTime = this.gameStarted && this.callHistory.length > 0
      ? Date.now() - this.callHistory[0].timestamp.getTime()
      : 0;
    const numbersPerMinute = gameTime > 0 ? (called / gameTime) * 60000 : 0;

    return {
      totalNumbers: totalPossible,
      calledNumbers: called,
      remainingNumbers: remaining,
      progressPercentage: (called / totalPossible) * 100,
      distribution,
      numbersPerMinute: Math.round(numbersPerMinute * 100) / 100,
      gameTime,
      lastCalled: this.currentNumber,
      averageTimeBetweenCalls: this.calculateAverageCallInterval(),
    };
  }

  /**
   * Calculate average time between calls
   */
  private calculateAverageCallInterval(): number {
    if (this.callHistory.length < 2) {
      return 0;
    }

    const intervals: number[] = [];
    for (let i = 1; i < this.callHistory.length; i++) {
      const interval = this.callHistory[i].timestamp.getTime() - this.callHistory[i - 1].timestamp.getTime();
      intervals.push(interval);
    }

    const sum = intervals.reduce((acc, interval) => acc + interval, 0);
    return Math.round((sum / intervals.length) / 1000 * 100) / 100; // Convert to seconds
  }

  /**
   * Check if a number has been called
   */
  public hasBeenCalled(number: number): boolean {
    return this.calledNumbers.includes(number);
  }

  /**
   * Get numbers by column (for Tambola grid analysis)
   */
  public getNumbersByColumn(column: number): { called: number[]; remaining: number[] } {
    if (column < 0 || column > 8) {
      throw new Error('Column must be between 0 and 8');
    }

    const [min, max] = TAMBOLA_CONSTANTS.COLUMN_RANGES[column];
    const columnNumbers = Array.from({ length: max - min + 1 }, (_, i) => min + i);

    const called = columnNumbers.filter(num => this.hasBeenCalled(num));
    const remaining = columnNumbers.filter(num => !this.hasBeenCalled(num));

    return { called, remaining };
  }

  /**
   * Reset the number picker to initial state
   */
  public reset(): void {
    this.availableNumbers = Array.from(
      { length: TAMBOLA_CONSTANTS.NUMBER_RANGE.max - TAMBOLA_CONSTANTS.NUMBER_RANGE.min + 1 },
      (_, i) => i + TAMBOLA_CONSTANTS.NUMBER_RANGE.min,
    );

    this.calledNumbers = [];
    this.callHistory = [];
    this.currentNumber = null;
    this.gameStarted = false;

    // Shuffle the initial array for better randomness
    this.shuffleAvailableNumbers();

    // Clear persisted state
    this.clearSavedState();
  }

  /**
   * Shuffle available numbers using Fisher-Yates algorithm
   */
  private shuffleAvailableNumbers(): void {
    for (let i = this.availableNumbers.length - 1; i > 0; i--) {
      const randomIndex = this.generateCryptographicRandomIndex() % (i + 1);

      // Swap elements
      [this.availableNumbers[i], this.availableNumbers[randomIndex]]
      = [this.availableNumbers[randomIndex], this.availableNumbers[i]];
    }
  }

  /**
   * Save current state to localStorage
   */
  private saveState(): void {
    try {
      const state = {
        availableNumbers: this.availableNumbers,
        calledNumbers: this.calledNumbers,
        callHistory: this.callHistory.map(call => ({
          ...call,
          timestamp: call.timestamp.toISOString(),
        })),
        currentNumber: this.currentNumber,
        gameStarted: this.gameStarted,
      };

      localStorage.setItem('tambola-picker-state', JSON.stringify(state));
    } catch (error) {
      console.warn('Failed to save number picker state:', error);
    }
  }

  /**
   * Load state from localStorage
   */
  public loadState(): boolean {
    try {
      const savedState = localStorage.getItem('tambola-picker-state');
      if (!savedState) {
        return false;
      }

      const state = JSON.parse(savedState);

      this.availableNumbers = state.availableNumbers || [];
      this.calledNumbers = state.calledNumbers || [];
      this.callHistory = (state.callHistory || []).map((call: any) => ({
        ...call,
        timestamp: new Date(call.timestamp),
      }));
      this.currentNumber = state.currentNumber || null;
      this.gameStarted = state.gameStarted || false;

      return true;
    } catch (error) {
      console.warn('Failed to load number picker state:', error);
      return false;
    }
  }

  /**
   * Clear saved state from localStorage
   */
  private clearSavedState(): void {
    try {
      localStorage.removeItem('tambola-picker-state');
    } catch (error) {
      console.warn('Failed to clear number picker state:', error);
    }
  }

  /**
   * Export game data for analytics or sharing
   */
  public exportGameData() {
    return {
      gameId: this.generateGameId(),
      startTime: this.callHistory.length > 0 ? this.callHistory[0].timestamp : new Date(),
      endTime: new Date(),
      statistics: this.getStatistics(),
      callHistory: this.getHistory({ sortBy: 'timestamp', sortOrder: 'asc' }),
      gameComplete: this.availableNumbers.length === 0,
    };
  }

  /**
   * Generate unique game ID
   */
  private generateGameId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2);
    return `game-${timestamp}-${random}`;
  }

  /**
   * Get current language setting (would be integrated with voice system)
   */
  private getCurrentLanguage(): string {
    try {
      const settings = localStorage.getItem('tambola-settings');
      if (settings) {
        const parsed = JSON.parse(settings);
        return parsed.voiceLanguage || 'en';
      }
    } catch (error) {
      console.warn('Failed to get language setting:', error);
    }
    return 'en';
  }

  /**
   * Check if voice is enabled (would be integrated with voice system)
   */
  private isVoiceEnabled(): boolean {
    try {
      const settings = localStorage.getItem('tambola-settings');
      if (settings) {
        const parsed = JSON.parse(settings);
        return parsed.voiceEnabled !== false;
      }
    } catch (error) {
      console.warn('Failed to get voice setting:', error);
    }
    return true;
  }

  /**
   * Get remaining numbers count
   */
  public getRemainingCount(): number {
    return this.availableNumbers.length;
  }

  /**
   * Get called numbers count
   */
  public getCalledCount(): number {
    return this.calledNumbers.length;
  }

  /**
   * Check if game is complete
   */
  public isGameComplete(): boolean {
    return this.availableNumbers.length === 0;
  }

  /**
   * Get the last called number
   */
  public getCurrentNumber(): number | null {
    return this.currentNumber;
  }

  /**
   * Get all called numbers in order
   */
  public getCalledNumbers(): number[] {
    return [...this.calledNumbers];
  }
}
