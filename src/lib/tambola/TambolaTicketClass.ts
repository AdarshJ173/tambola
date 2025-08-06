import type {
  TambolaGrid,
  TambolaTicket,
  TicketGenerationOptions,
} from '@/types/tambola';
import {
  TAMBOLA_CONSTANTS,
} from '@/types/tambola';

/**
 * Advanced Tambola Ticket Generator with AI-powered smart customization
 * Implements proper Tambola rules with cultural adaptations for Telangana traditions
 */
export class TambolaTicketClass {
  private usedNumbers: Set<number> = new Set();

  /**
   * Generate multiple valid Tambola tickets
   */
  public generateTickets(
    count: number,
    options: TicketGenerationOptions = {},
  ): TambolaTicket[] {
    if (count < 1 || count > TAMBOLA_CONSTANTS.MAX_TICKETS_PER_GENERATION) {
      throw new Error(`Ticket count must be between 1 and ${TAMBOLA_CONSTANTS.MAX_TICKETS_PER_GENERATION}`);
    }

    this.usedNumbers.clear();
    const tickets: TambolaTicket[] = [];

    for (let i = 0; i < count; i++) {
      const ticket = this.generateSingleTicket(options);
      tickets.push(ticket);
    }

    return tickets;
  }

  /**
   * Generate a single valid Tambola ticket
   */
  private generateSingleTicket(options: TicketGenerationOptions): TambolaTicket {
    const grid = this.createValidGrid(options);

    return {
      id: this.generateTicketId(),
      grid,
      generatedAt: new Date(),
      metadata: {
        luckyNumbers: options.luckyNumbers || [],
        aiGenerated: options.useAISmart || false,
        theme: options.theme || 'default',
      },
    };
  }

  /**
   * Create a valid 9x3 grid following Tambola rules
   */
  private createValidGrid(options: TicketGenerationOptions): TambolaGrid {
    const grid: TambolaGrid = [
      [null, null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null, null],
    ];

    // Generate column-wise to ensure proper distribution
    for (let col = 0; col < 9; col++) {
      const colNumbers = this.generateColumnNumbers(col, options);
      this.distributeColumnNumbers(grid, col, colNumbers);
    }

    // Validate and fix grid if necessary
    this.validateAndFixGrid(grid);

    return grid;
  }

  /**
   * Generate numbers for a specific column with AI weighting
   */
  private generateColumnNumbers(column: number, options: TicketGenerationOptions): number[] {
    const [min, max] = TAMBOLA_CONSTANTS.COLUMN_RANGES[column];
    const availableNumbers = this.getAvailableNumbersInRange(min, max);

    if (availableNumbers.length < 1) {
      throw new Error(`Not enough available numbers for column ${column}`);
    }

    // Determine how many numbers needed for this column (1-3 per column)
    const numbersNeeded = this.calculateNumbersNeededForColumn(column, availableNumbers.length);

    // Apply AI smart selection
    const selectedNumbers = options.useAISmart
      ? this.aiSmartSelection(availableNumbers, numbersNeeded, options)
      : this.randomSelection(availableNumbers, numbersNeeded);

    // Mark numbers as used
    selectedNumbers.forEach(num => this.usedNumbers.add(num));

    return selectedNumbers.sort((a, b) => a - b);
  }

  /**
   * AI-powered smart number selection with cultural weighting
   */
  private aiSmartSelection(
    availableNumbers: number[],
    count: number,
    options: TicketGenerationOptions,
  ): number[] {
    const weighted: Array<{ number: number; weight: number }> = availableNumbers.map(num => ({
      number: num,
      weight: this.calculateNumberWeight(num, options),
    }));

    // Sort by weight (descending) and add some randomness
    weighted.sort((a, b) => {
      const weightDiff = b.weight - a.weight;
      // Add small random factor to prevent deterministic selection
      return weightDiff !== 0 ? weightDiff : Math.random() - 0.5;
    });

    // Select top weighted numbers with some randomness
    const selected: number[] = [];
    const topCandidates = weighted.slice(0, Math.min(count * 2, weighted.length));

    while (selected.length < count && topCandidates.length > 0) {
      const randomIndex = Math.floor(Math.random() * Math.min(3, topCandidates.length));
      const candidate = topCandidates.splice(randomIndex, 1)[0];
      selected.push(candidate.number);
    }

    return selected;
  }

  /**
   * Calculate weight for AI selection based on various factors
   */
  private calculateNumberWeight(number: number, options: TicketGenerationOptions): number {
    let weight = 1.0;

    // Lucky numbers get highest priority
    if (options.luckyNumbers?.includes(number)) {
      weight += 5.0;
    }

    // Auspicious numbers for Telangana culture
    if (TAMBOLA_CONSTANTS.AUSPICIOUS_NUMBERS.telangana.includes(number)) {
      weight += (options.auspiciousWeight || 0.3);
    }

    // Indian cultural numbers
    if (TAMBOLA_CONSTANTS.AUSPICIOUS_NUMBERS.indian.includes(number)) {
      weight += 0.2;
    }

    // Prefer round numbers slightly
    if (number % 10 === 0) {
      weight += 0.1;
    }

    // Prefer numbers ending in 7 (lucky in Indian culture)
    if (number % 10 === 7) {
      weight += 0.15;
    }

    // Add small random factor for variability
    weight += Math.random() * 0.1;

    return weight;
  }

  /**
   * Random selection fallback
   */
  private randomSelection(availableNumbers: number[], count: number): number[] {
    const shuffled = [...availableNumbers].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  /**
   * Get available numbers in range that haven't been used
   */
  private getAvailableNumbersInRange(min: number, max: number): number[] {
    const numbers: number[] = [];
    for (let i = min; i <= max; i++) {
      if (!this.usedNumbers.has(i)) {
        numbers.push(i);
      }
    }
    return numbers;
  }

  /**
   * Calculate how many numbers are needed for a column
   */
  private calculateNumbersNeededForColumn(column: number, availableCount: number): number {
    // Each column should have 1-3 numbers across all rows
    // Ensure we don't exceed available numbers
    const maxPossible = Math.min(3, availableCount);
    const minNeeded = Math.min(1, availableCount);

    // Random distribution but ensure we have enough numbers overall
    return Math.floor(Math.random() * (maxPossible - minNeeded + 1)) + minNeeded;
  }

  /**
   * Distribute column numbers across the three rows
   */
  private distributeColumnNumbers(grid: TambolaGrid, column: number, numbers: number[]): void {
    if (numbers.length === 0) {
      return;
    }

    // Randomly distribute numbers across available rows for this column
    const availableRows = [0, 1, 2];

    for (const number of numbers) {
      if (availableRows.length === 0) {
        break;
      }

      const randomRowIndex = Math.floor(Math.random() * availableRows.length);
      const rowIndex = availableRows[randomRowIndex];

      grid[rowIndex][column] = number;

      // Remove row if it's getting full (optional strategy)
      if (Math.random() < 0.3) { // 30% chance to make row unavailable
        availableRows.splice(randomRowIndex, 1);
      }
    }
  }

  /**
   * Validate grid follows Tambola rules and fix if necessary
   */
  private validateAndFixGrid(grid: TambolaGrid): void {
    // Ensure each row has exactly 5 numbers and 4 blanks
    for (let row = 0; row < 3; row++) {
      const numberCount = grid[row].filter(cell => cell !== null).length;

      if (numberCount < TAMBOLA_CONSTANTS.NUMBERS_PER_ROW) {
        this.addNumbersToRow(grid, row, TAMBOLA_CONSTANTS.NUMBERS_PER_ROW - numberCount);
      } else if (numberCount > TAMBOLA_CONSTANTS.NUMBERS_PER_ROW) {
        this.removeNumbersFromRow(grid, row, numberCount - TAMBOLA_CONSTANTS.NUMBERS_PER_ROW);
      }
    }

    // Ensure columns are sorted
    for (let col = 0; col < 9; col++) {
      const columnNumbers: number[] = [];

      for (let row = 0; row < 3; row++) {
        if (grid[row][col] !== null) {
          columnNumbers.push(grid[row][col] as number);
        }
      }

      columnNumbers.sort((a, b) => a - b);

      // Redistribute sorted numbers
      let numIndex = 0;
      for (let row = 0; row < 3; row++) {
        if (grid[row][col] !== null) {
          grid[row][col] = columnNumbers[numIndex++];
        }
      }
    }
  }

  /**
   * Add numbers to a row that has too few
   */
  private addNumbersToRow(grid: TambolaGrid, row: number, count: number): void {
    const emptyColumns: number[] = [];

    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === null) {
        emptyColumns.push(col);
      }
    }

    // Randomly select columns to fill
    const shuffledEmpty = emptyColumns.sort(() => Math.random() - 0.5);

    for (let i = 0; i < Math.min(count, shuffledEmpty.length); i++) {
      const col = shuffledEmpty[i];
      const [min, max] = TAMBOLA_CONSTANTS.COLUMN_RANGES[col];
      const availableNumbers = this.getAvailableNumbersInRange(min, max);

      if (availableNumbers.length > 0) {
        const randomNumber = availableNumbers[Math.floor(Math.random() * availableNumbers.length)];
        grid[row][col] = randomNumber;
        this.usedNumbers.add(randomNumber);
      }
    }
  }

  /**
   * Remove numbers from a row that has too many
   */
  private removeNumbersFromRow(grid: TambolaGrid, row: number, count: number): void {
    const numberedColumns: number[] = [];

    for (let col = 0; col < 9; col++) {
      if (grid[row][col] !== null) {
        numberedColumns.push(col);
      }
    }

    // Randomly select columns to clear
    const shuffledNumbered = numberedColumns.sort(() => Math.random() - 0.5);

    for (let i = 0; i < Math.min(count, shuffledNumbered.length); i++) {
      const col = shuffledNumbered[i];
      const number = grid[row][col] as number;
      grid[row][col] = null;
      this.usedNumbers.delete(number);
    }
  }

  /**
   * Generate a unique ticket ID
   */
  private generateTicketId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2);
    return `tambola-${timestamp}-${random}`;
  }

  /**
   * Validate if a grid follows proper Tambola rules
   */
  public static validateGrid(grid: TambolaGrid): boolean {
    // Check grid dimensions
    if (grid.length !== 3 || grid.some(row => row.length !== 9)) {
      return false;
    }

    // Check each row has exactly 5 numbers
    for (const row of grid) {
      const numberCount = row.filter(cell => cell !== null).length;
      if (numberCount !== TAMBOLA_CONSTANTS.NUMBERS_PER_ROW) {
        return false;
      }
    }

    // Check numbers are in correct column ranges and sorted
    for (let col = 0; col < 9; col++) {
      const [min, max] = TAMBOLA_CONSTANTS.COLUMN_RANGES[col];
      const columnNumbers: number[] = [];

      for (let row = 0; row < 3; row++) {
        const cell = grid[row][col];
        if (cell !== null) {
          if (cell < min || cell > max) {
            return false;
          }
          columnNumbers.push(cell);
        }
      }

      // Check if column numbers are sorted
      const sorted = [...columnNumbers].sort((a, b) => a - b);
      if (!columnNumbers.every((num, idx) => num === sorted[idx])) {
        return false;
      }
    }

    // Check for duplicate numbers
    const allNumbers: number[] = [];
    for (const row of grid) {
      for (const cell of row) {
        if (cell !== null) {
          if (allNumbers.includes(cell)) {
            return false;
          }
          allNumbers.push(cell);
        }
      }
    }

    return true;
  }

  /**
   * Reset the generator state
   */
  public reset(): void {
    this.usedNumbers.clear();
  }
}
