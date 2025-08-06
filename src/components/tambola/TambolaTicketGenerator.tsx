'use client';

import type { TambolaTicket } from '@/types/tambola';
import { useCallback, useRef, useState } from 'react';
import { TambolaTicketClass } from '@/lib/tambola/TambolaTicketClass';

type TambolaTicketGeneratorProps = {
  onBack: () => void;
};

export function TambolaTicketGenerator({ onBack }: TambolaTicketGeneratorProps) {
  const [quantity, setQuantity] = useState(1);
  const [luckyNumbers, setLuckyNumbers] = useState('');
  const [tickets, setTickets] = useState<TambolaTicket[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [markedNumbers, setMarkedNumbers] = useState<Set<string>>(new Set());
  const ticketGeneratorRef = useRef<TambolaTicketClass>(new TambolaTicketClass());

  const generateTickets = useCallback(async () => {
    setIsGenerating(true);
    try {
      // Parse lucky numbers
      const parsedLuckyNumbers = luckyNumbers
        .split(',')
        .map(n => Number.parseInt(n.trim()))
        .filter(n => !isNaN(n) && n >= 1 && n <= 90);

      // Generate tickets with a slight delay for smooth UX
      await new Promise(resolve => setTimeout(resolve, 500));

      const newTickets = ticketGeneratorRef.current.generateTickets(quantity, {
        luckyNumbers: parsedLuckyNumbers,
        useAISmart: true,
      });

      setTickets(newTickets);
    } catch (error) {
      console.error('Error generating tickets:', error);
      // Show toast notification
    } finally {
      setIsGenerating(false);
    }
  }, [quantity, luckyNumbers]);

  const toggleNumberMark = useCallback((ticketId: string, number: number) => {
    const key = `${ticketId}-${number}`;
    setMarkedNumbers((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(key)) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });

    // Haptic feedback on mobile
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }
  }, []);

  const exportToPDF = useCallback(() => {
    // Implementation for PDF export
    console.log('Exporting to PDF...');
  }, [tickets]);

  const printTickets = useCallback(() => {
    window.print();
  }, []);

  const isNumberMarked = useCallback((ticketId: string, number: number) => {
    return markedNumbers.has(`${ticketId}-${number}`);
  }, [markedNumbers]);

  return (
    <div className="h-full w-full bg-white transition-colors duration-300 dark:bg-gray-900">
      {/* Header */}
      <div className="sticky top-16 z-40 border-b border-gray-100 bg-white/80 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-900/80">
        <div className="w-full px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="rounded-lg p-2 text-gray-600 transition-all duration-200 hover:bg-purple-50 hover:text-purple-600 dark:text-gray-400 dark:hover:bg-purple-900/20 dark:hover:text-purple-400"
                aria-label="Back to home"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <polyline points="15,18 9,12 15,6" />
                </svg>
              </button>
              <h2 className="font-['Playfair_Display'] text-2xl font-medium text-gray-900 dark:text-white">
                Ticket Generator
              </h2>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl space-y-8 px-4 py-8">
        {/* Generation Form */}
        <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Quantity Input */}
            <div className="space-y-2">
              <label htmlFor="ticket-quantity" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Number of Tickets
              </label>
              <input
                type="number"
                id="ticket-quantity"
                min="1"
                max="6"
                value={quantity}
                onChange={e => setQuantity(Math.max(1, Math.min(6, Number.parseInt(e.target.value) || 1)))}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-500 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-purple-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
                aria-describedby="quantity-help"
              />
              <p id="quantity-help" className="text-xs text-gray-500 dark:text-gray-400">
                Generate 1-6 tickets at once
              </p>
            </div>

            {/* Lucky Numbers Input */}
            <div className="space-y-2">
              <label htmlFor="lucky-numbers" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Lucky Numbers (Optional)
              </label>
              <input
                type="text"
                id="lucky-numbers"
                value={luckyNumbers}
                onChange={e => setLuckyNumbers(e.target.value)}
                placeholder="e.g., 7, 21, 27"
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-500 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-purple-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
                aria-describedby="lucky-help"
              />
              <p id="lucky-help" className="text-xs text-gray-500 dark:text-gray-400">
                Comma-separated auspicious numbers (1-90)
              </p>
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={generateTickets}
            disabled={isGenerating}
            className="flex w-full transform items-center justify-center space-x-2 rounded-xl bg-purple-600 px-6 py-4 font-medium text-white shadow-sm transition-all duration-200 hover:scale-[1.02] hover:bg-purple-700 hover:shadow-lg focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none disabled:transform-none disabled:bg-gray-400 dark:focus:ring-offset-gray-800"
          >
            {isGenerating && (
              <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="m12 2a10 10 0 0 1 10 10h-2a8 8 0 0 0-8-8v-2z" />
              </svg>
            )}
            <span>{isGenerating ? 'Generating...' : 'Generate Tickets'}</span>
          </button>
        </div>

        {/* Generated Tickets */}
        {tickets.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Generated Tickets (
                {tickets.length}
                )
              </h3>
              <div className="flex space-x-3">
                <button
                  onClick={printTickets}
                  className="flex items-center space-x-2 rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 shadow-sm transition-all duration-200 hover:border-purple-300 hover:text-purple-600 hover:shadow-md focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-purple-500 dark:hover:text-purple-400 dark:focus:ring-offset-gray-900"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <polyline points="6,9 6,2 18,2 18,9" />
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                    <rect x="6" y="14" width="12" height="8" />
                  </svg>
                  <span>Print</span>
                </button>
                <button
                  onClick={exportToPDF}
                  className="flex items-center space-x-2 rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 shadow-sm transition-all duration-200 hover:border-purple-300 hover:text-purple-600 hover:shadow-md focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-purple-500 dark:hover:text-purple-400 dark:focus:ring-offset-gray-900"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14,2 14,8 20,8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10,9 9,9 8,9" />
                  </svg>
                  <span>PDF</span>
                </button>
              </div>
            </div>

            {/* Tickets Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {tickets.map((ticket, index) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  index={index}
                  onToggleNumber={toggleNumberMark}
                  isNumberMarked={isNumberMarked}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Individual Ticket Component
function TicketCard({
  ticket,
  index,
  onToggleNumber,
  isNumberMarked,
}: {
  ticket: TambolaTicket;
  index: number;
  onToggleNumber: (ticketId: string, number: number) => void;
  isNumberMarked: (ticketId: string, number: number) => boolean;
}) {
  return (
    <div className="animate-fade-in-up space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800" style={{ animationDelay: `${index * 100}ms` }}>
      <div className="flex items-center justify-between">
        <h4 className="text-lg font-medium text-gray-900 dark:text-white">
          Ticket #
          {index + 1}
        </h4>
        <span className="rounded-full bg-purple-100 px-2 py-1 text-xs text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
          ID:
          {' '}
          {ticket.id.slice(-6)}
        </span>
      </div>

      {/* Ticket Grid */}
      <div className="grid grid-cols-9 gap-1 rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50">
        {ticket.grid.map((row, rowIndex) =>
          row.map((cell, colIndex) => (
            <button
              key={`${rowIndex}-${colIndex}`}
              onClick={() => cell !== null && onToggleNumber(ticket.id, cell)}
              className={`
                flex aspect-square items-center justify-center rounded-md text-sm font-medium transition-all duration-200
                ${cell === null
              ? 'cursor-default bg-transparent'
              : isNumberMarked(ticket.id, cell)
                ? 'scale-95 bg-purple-500 text-white shadow-sm'
                : 'cursor-pointer border border-gray-300 bg-white text-gray-900 hover:scale-105 hover:border-purple-300 hover:bg-purple-50 dark:border-gray-500 dark:bg-gray-600 dark:text-white dark:hover:border-purple-500 dark:hover:bg-purple-900/20'
            }
              `}
              disabled={cell === null}
              aria-label={cell ? `Number ${cell}` : 'Empty cell'}
            >
              {cell}
            </button>
          )),
        )}
      </div>

      {/* Ticket Stats */}
      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>Numbers per row: 5</span>
        <span>Total numbers: 15</span>
      </div>
    </div>
  );
}
