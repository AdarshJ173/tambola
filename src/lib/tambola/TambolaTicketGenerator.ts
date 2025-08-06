import type { TambolaTicket, TicketGenerationOptions } from '@/types/tambola';
import { TAMBOLA_CONSTANTS } from '@/types/tambola';
import { TambolaTicketClass } from './TambolaTicketClass';

/**
 * Advanced Tambola Ticket Generator with AI-powered smart customization
 * Implements robust logic with cultural adaptations for Telangana traditions
 * and minimalistic serenity features for enhanced user experience
 */
export class TambolaTicketGenerator {
  private ticketClass: TambolaTicketClass;
  private generatedTicketsHistory: TambolaTicket[] = [];
  private numberFrequencyMap: Map<number, number> = new Map();
  private sessionStartTime: Date;
  private aiAdaptationLevel: 'subtle' | 'moderate' | 'strong' = 'moderate';

  constructor() {
    this.ticketClass = new TambolaTicketClass();
    this.sessionStartTime = new Date();
    this.initializeFrequencyMap();
  }

  /**
   * Initialize frequency tracking for AI adaptation
   */
  private initializeFrequencyMap(): void {
    for (let i = 1; i <= 90; i++) {
      this.numberFrequencyMap.set(i, 0);
    }
  }

  /**
   * Generate a single ticket with enhanced AI logic
   */
  generateTicket(options: TicketGenerationOptions = {}): TambolaTicket {
    // Apply cultural enhancements and AI optimizations
    const enhancedOptions = this.enhanceOptionsWithAI(options);

    const tickets = this.ticketClass.generateTickets(1, enhancedOptions);
    const ticket = tickets[0];

    // Track generated ticket for adaptive learning
    this.trackGeneratedTicket(ticket);

    return ticket;
  }

  /**
   * Generate multiple tickets with distribution balancing
   */
  generateTickets(count: number, options: TicketGenerationOptions = {}): TambolaTicket[] {
    if (count < 1 || count > TAMBOLA_CONSTANTS.MAX_TICKETS_PER_GENERATION) {
      throw new Error(`Ticket count must be between 1 and ${TAMBOLA_CONSTANTS.MAX_TICKETS_PER_GENERATION}`);
    }

    const enhancedOptions = this.enhanceOptionsWithAI(options);
    const tickets = [];

    // Generate tickets with progressive AI enhancement
    for (let i = 0; i < count; i++) {
      const progressiveOptions = {
        ...enhancedOptions,
        // Reduce overlap probability for subsequent tickets
        diversityBoost: i * 0.1,
        generationIndex: i,
      };

      const ticket = this.ticketClass.generateTickets(1, progressiveOptions)[0];
      this.trackGeneratedTicket(ticket);
      tickets.push(ticket);
    }

    return this.optimizeTicketSet(tickets);
  }

  /**
   * Enhance options with AI-powered cultural and serenity adaptations
   */
  private enhanceOptionsWithAI(options: TicketGenerationOptions): TicketGenerationOptions {
    const enhanced: TicketGenerationOptions = {
      ...options,
      useAISmart: true,
      auspiciousWeight: this.calculateAuspiciousWeight(options),
    };

    // Apply Telangana cultural preferences
    enhanced.luckyNumbers = this.enhanceLuckyNumbers(options.luckyNumbers || []);

    // Apply serenity mode adaptations if enabled
    if (this.isSerenityModeActive()) {
      enhanced.theme = 'serenity';
      enhanced.auspiciousWeight = Math.min(enhanced.auspiciousWeight || 0.3, 0.5);
    }

    return enhanced;
  }

  /**
   * Calculate dynamic auspicious weight based on session context
   */
  private calculateAuspiciousWeight(options: TicketGenerationOptions): number {
    let baseWeight = options.auspiciousWeight || 0.3;

    // Increase weight during festive seasons (simplified logic)
    const currentMonth = new Date().getMonth();
    const festiveMonths = [8, 9, 10]; // Sep, Oct, Nov (Dussehra, Diwali season)
    if (festiveMonths.includes(currentMonth)) {
      baseWeight += 0.1;
    }

    // Increase weight based on session length (user engagement)
    const sessionMinutes = (Date.now() - this.sessionStartTime.getTime()) / (1000 * 60);
    if (sessionMinutes > 10) {
      baseWeight += 0.05; // More cultural numbers for longer sessions
    }

    return Math.min(baseWeight, 0.7); // Cap at 70%
  }

  /**
   * Enhance lucky numbers with Telangana cultural numbers
   */
  private enhanceLuckyNumbers(userLucky: number[]): number[] {
    const culturalNumbers = [...TAMBOLA_CONSTANTS.AUSPICIOUS_NUMBERS.telangana];
    const enhanced = [...userLucky];

    // Add 2-3 cultural numbers if user hasn't specified many
    if (enhanced.length < 3) {
      const toAdd = Math.min(3 - enhanced.length, culturalNumbers.length);
      for (let i = 0; i < toAdd; i++) {
        const culturalNum = culturalNumbers[Math.floor(Math.random() * culturalNumbers.length)];
        if (!enhanced.includes(culturalNum)) {
          enhanced.push(culturalNum);
        }
      }
    }

    return enhanced;
  }

  /**
   * Track generated ticket for adaptive learning
   */
  private trackGeneratedTicket(ticket: TambolaTicket): void {
    this.generatedTicketsHistory.push(ticket);

    // Update frequency map
    ticket.grid.flat().forEach((cell) => {
      if (cell !== null) {
        const currentFreq = this.numberFrequencyMap.get(cell) || 0;
        this.numberFrequencyMap.set(cell, currentFreq + 1);
      }
    });

    // Keep only last 50 tickets for memory efficiency
    if (this.generatedTicketsHistory.length > 50) {
      this.generatedTicketsHistory.shift();
    }
  }

  /**
   * Optimize ticket set to reduce number overlap and improve game balance
   */
  private optimizeTicketSet(tickets: TambolaTicket[]): TambolaTicket[] {
    // Calculate overlap matrix
    const overlapMatrix = this.calculateTicketOverlaps(tickets);

    // If overlap is too high, regenerate some tickets
    const maxOverlap = tickets.length > 3 ? 3 : 2;

    for (let i = 0; i < tickets.length; i++) {
      for (let j = i + 1; j < tickets.length; j++) {
        if (overlapMatrix[i][j] > maxOverlap) {
          // Regenerate ticket with higher diversity
          const diverseOptions = {
            useAISmart: true,
            diversityBoost: 0.3,
            avoidNumbers: this.extractNumbersFromTickets([tickets[i]]),
          };
          tickets[j] = this.ticketClass.generateTickets(1, diverseOptions)[0];
        }
      }
    }

    return tickets;
  }

  /**
   * Calculate overlap between tickets
   */
  private calculateTicketOverlaps(tickets: TambolaTicket[]): number[][] {
    const matrix = Array.from({ length: tickets.length }).fill(0).map(() => Array.from({ length: tickets.length }).fill(0));

    for (let i = 0; i < tickets.length; i++) {
      for (let j = i + 1; j < tickets.length; j++) {
        const numbersI = new Set(tickets[i].grid.flat().filter(n => n !== null));
        const numbersJ = new Set(tickets[j].grid.flat().filter(n => n !== null));

        const overlap = [...numbersI].filter(n => numbersJ.has(n)).length;
        matrix[i][j] = matrix[j][i] = overlap;
      }
    }

    return matrix;
  }

  /**
   * Extract all numbers from a set of tickets
   */
  private extractNumbersFromTickets(tickets: TambolaTicket[]): number[] {
    const numbers: number[] = [];
    tickets.forEach((ticket) => {
      ticket.grid.flat().forEach((cell) => {
        if (cell !== null) {
          numbers.push(cell);
        }
      });
    });
    return [...new Set(numbers)];
  }

  /**
   * Check if serenity mode is active (simplified detection)
   */
  private isSerenityModeActive(): boolean {
    // In a real implementation, this would check device sensors, user preferences, etc.
    // For now, return true during evening hours (serenity time)
    const currentHour = new Date().getHours();
    return currentHour >= 18 || currentHour <= 6;
  }

  /**
   * Get generation analytics
   */
  getAnalytics(): {
    totalGenerated: number;
    sessionDuration: number;
    popularNumbers: number[];
    culturalBoost: boolean;
  } {
    const sessionDuration = Date.now() - this.sessionStartTime.getTime();
    const popularNumbers = Array.from(this.numberFrequencyMap.entries())
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([num]) => num);

    return {
      totalGenerated: this.generatedTicketsHistory.length,
      sessionDuration: Math.floor(sessionDuration / 1000), // seconds
      popularNumbers,
      culturalBoost: this.isSerenityModeActive(),
    };
  }

  /**
   * Set AI adaptation level
   */
  setAdaptationLevel(level: 'subtle' | 'moderate' | 'strong'): void {
    this.aiAdaptationLevel = level;
  }

  /**
   * Reset the generator state with preserved analytics
   */
  reset(): void {
    this.ticketClass.reset();
    // Keep some history for better AI learning
    if (this.generatedTicketsHistory.length > 10) {
      this.generatedTicketsHistory = this.generatedTicketsHistory.slice(-10);
    }
  }

  /**
   * Complete reset including analytics
   */
  hardReset(): void {
    this.ticketClass.reset();
    this.generatedTicketsHistory = [];
    this.initializeFrequencyMap();
    this.sessionStartTime = new Date();
  }
}
