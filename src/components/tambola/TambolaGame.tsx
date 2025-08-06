'use client';

import type { VoiceSystem } from '@/lib/tambola/VoiceSystem';
import type { TambolaTicket } from '@/types/tambola';
import { useCallback, useEffect, useRef, useState } from 'react';
import { QuantumNumberPicker } from '@/lib/tambola/QuantumNumberPicker';
import { TambolaTicketGenerator } from '@/lib/tambola/TambolaTicketGenerator';

type TambolaGameProps = {
  onBack: () => void;
  voiceSystem: VoiceSystem;
};

type PlayerTicket = {
  id: string;
  markedNumbers: Set<number>;
} & TambolaTicket;

type MultiplayerPlayer = {
  id: string;
  name: string;
  avatar: string;
  isHost: boolean;
  isOnline: boolean;
  joinedAt: Date;
  tickets: PlayerTicket[];
  stats: {
    totalWins: number;
    patternsAchieved: string[];
    lastActivity: Date;
  };
};

export function TambolaGame({ onBack, voiceSystem }: TambolaGameProps) {
  const [currentNumber, setCurrentNumber] = useState<number | null>(null);
  const [calledNumbers, setCalledNumbers] = useState<number[]>([]);
  const [isPickingNumber, setIsPickingNumber] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [autoSelect, setAutoSelect] = useState(true);
  const [isAutoPicking, setIsAutoPicking] = useState(false);
  const [playerTickets, setPlayerTickets] = useState<PlayerTicket[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roomCode, setRoomCode] = useState('VIBE123');
  const numberPickerRef = useRef<QuantumNumberPicker>(new QuantumNumberPicker());
  const ticketGeneratorRef = useRef<TambolaTicketGenerator>(new TambolaTicketGenerator());

  // Mock multiplayer players with unique tickets
  const [multiplayerPlayers, setMultiplayerPlayers] = useState<MultiplayerPlayer[]>(() => {
    const mockPlayers: MultiplayerPlayer[] = [
      {
        id: 'player1',
        name: 'Alice Kumar',
        avatar: '👩‍💼',
        isHost: false,
        isOnline: true,
        joinedAt: new Date(Date.now() - 1000 * 60 * 5), // 5 minutes ago
        tickets: [{
          id: `mp-t1-${Date.now()}`,
          grid: ticketGeneratorRef.current.generateTickets(1)[0].grid,
          markedNumbers: new Set<number>(),
        }],
        stats: {
          totalWins: 3,
          patternsAchieved: [],
          lastActivity: new Date(),
        },
      },
      {
        id: 'player2',
        name: 'Bob Smith',
        avatar: '👨‍💻',
        isHost: false,
        isOnline: true,
        joinedAt: new Date(Date.now() - 1000 * 60 * 8), // 8 minutes ago
        tickets: [{
          id: `mp-t2-${Date.now()}`,
          grid: ticketGeneratorRef.current.generateTickets(1)[0].grid,
          markedNumbers: new Set<number>(),
        }],
        stats: {
          totalWins: 1,
          patternsAchieved: [],
          lastActivity: new Date(),
        },
      },
      {
        id: 'player3',
        name: 'Charlie Dev',
        avatar: '🧑‍🎨',
        isHost: false,
        isOnline: true,
        joinedAt: new Date(Date.now() - 1000 * 60 * 3), // 3 minutes ago
        tickets: [{
          id: `mp-t3-${Date.now()}`,
          grid: ticketGeneratorRef.current.generateTickets(1)[0].grid,
          markedNumbers: new Set<number>(),
        }],
        stats: {
          totalWins: 7,
          patternsAchieved: [],
          lastActivity: new Date(),
        },
      },
    ];

    return mockPlayers;
  });

  // Current player (host)
  const currentPlayer: MultiplayerPlayer = {
    id: 'host',
    name: 'You (Host)',
    avatar: '🎯',
    isHost: true,
    isOnline: true,
    joinedAt: new Date(Date.now() - 1000 * 60 * 10),
    tickets: playerTickets,
    stats: {
      totalWins: 12,
      patternsAchieved: [],
      lastActivity: new Date(),
    },
  };

  // Update multiplayer players' tickets when numbers are called
  useEffect(() => {
    if (!currentNumber) {
      return;
    }

    setMultiplayerPlayers((prevPlayers) => {
      return prevPlayers.map((player) => {
        const updatedTickets = player.tickets.map((ticket) => {
          const hasNumber = ticket.grid.some(row => row.includes(currentNumber));
          if (hasNumber) {
            const newMarked = new Set(ticket.markedNumbers);
            newMarked.add(currentNumber);
            return {
              ...ticket,
              markedNumbers: newMarked,
            };
          }
          return ticket;
        });

        return {
          ...player,
          tickets: updatedTickets,
          stats: {
            ...player.stats,
            lastActivity: new Date(),
          },
        };
      });
    });
  }, [currentNumber]);

  // Generate the full Tambola board (1-90)
  const fullBoard = Array.from({ length: 90 }, (_, i) => i + 1);

  const [autoPickSpeed, setAutoPickSpeed] = useState(5); // in seconds
  const autoPickIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Refined ticket generation with real-time updates
  const generatePlayerTickets = useCallback((quantity: number) => {
    if (quantity < 1 || quantity > 6) {
      return;
    }
    const newTickets = ticketGeneratorRef.current.generateTickets(quantity, {});
    const playerTicketsToAdd: PlayerTicket[] = newTickets.map(ticket => ({
      ...ticket,
      id: ticket.id, // Use the ID from the generator
      markedNumbers: new Set<number>(),
    }));

    setPlayerTickets(prev => [...prev, ...playerTicketsToAdd]);

    // If a number has been called, mark it on the new tickets
    if (currentNumber && autoSelect) {
      setTimeout(() => {
        setPlayerTickets(prev => prev.map((t) => {
          if (playerTicketsToAdd.some(p => p.id === t.id)) {
            const newMarked = new Set(t.markedNumbers);
            if (t.grid.flat().includes(currentNumber)) {
              newMarked.add(currentNumber);
            }
            return { ...t, markedNumbers: newMarked };
          }
          return t;
        }));
      }, 100);
    }
  }, [currentNumber, autoSelect]);

  // Add a new mock player
  const addMockPlayer = useCallback(() => {
    const playerId = `player${multiplayerPlayers.length + 1}`;
    const newPlayer: MultiplayerPlayer = {
      id: playerId,
      name: `Player ${multiplayerPlayers.length + 2}`,
      avatar: '🧑‍🚀',
      isHost: false,
      isOnline: true,
      joinedAt: new Date(),
      tickets: [{
        id: `mp-t${multiplayerPlayers.length + 1}-${Date.now()}`,
        grid: ticketGeneratorRef.current.generateTickets(1)[0].grid,
        markedNumbers: new Set<number>(),
      }],
      stats: {
        totalWins: Math.floor(Math.random() * 5),
        patternsAchieved: [],
        lastActivity: new Date(),
      },
    };
    setMultiplayerPlayers(prev => [...prev, newPlayer]);
  }, [multiplayerPlayers.length]);

  // Remove a ticket
  const removeTicket = useCallback((ticketId: string) => {
    setPlayerTickets(prev => prev.filter(t => t.id !== ticketId));
  }, []);

  // Toggle number marking on a ticket
  const toggleNumberOnTicket = useCallback((ticketId: string, number: number) => {
    setPlayerTickets(prev => prev.map((ticket) => {
      if (ticket.id === ticketId) {
        const newMarkedNumbers = new Set(ticket.markedNumbers);
        if (newMarkedNumbers.has(number)) {
          newMarkedNumbers.delete(number);
        } else {
          newMarkedNumbers.add(number);
        }
        return { ...ticket, markedNumbers: newMarkedNumbers };
      }
      return ticket;
    }));
  }, []);

  // Enhanced Pattern detection function with comprehensive winning patterns
  const detectWinningPatterns = useCallback((ticket: PlayerTicket) => {
    const patterns: string[] = [];
    const { grid, markedNumbers } = ticket;

    // Validate grid structure
    if (!grid || grid.length !== 3 || !grid.every(row => row.length === 9)) {
      console.warn('Invalid ticket grid structure');
      return patterns;
    }

    // Helper function to check if a number is validly marked
    const isValidlyMarked = (num: number | null): boolean => {
      return num !== null && markedNumbers.has(num);
    };

    // 1. FULL HOUSE - All 15 numbers marked
    const allNumbers = grid.flat().filter(cell => cell !== null) as number[];
    const markedCount = allNumbers.filter(num => markedNumbers.has(num)).length;
    if (markedCount === allNumbers.length && allNumbers.length === 15) {
      patterns.push('🏠 Full House');
    }

    // 2. LINES (ROWS) - Complete horizontal lines
    grid.forEach((row, rowIndex) => {
      const rowNumbers = row.filter(cell => cell !== null) as number[];
      const markedInRow = rowNumbers.filter(num => markedNumbers.has(num));

      // Must have exactly 5 numbers per row and all must be marked
      if (rowNumbers.length === 5 && markedInRow.length === 5) {
        patterns.push(`📏 Top Line`);
        if (rowIndex === 0) {
          patterns.push('🔝 First Line');
        }
        if (rowIndex === 1) {
          patterns.push('🔄 Middle Line');
        }
        if (rowIndex === 2) {
          patterns.push('🔻 Bottom Line');
        }
      }
    });

    // 3. EARLY FIVE - First 5 numbers on any ticket
    if (markedCount === 5 && calledNumbers.length <= 15) {
      patterns.push('⚡ Early Five');
    }

    // 4. COLUMNS - Complete vertical columns
    for (let col = 0; col < 9; col++) {
      const colNumbers = grid.map(row => row[col]).filter(cell => cell !== null) as number[];
      const markedInCol = colNumbers.filter(num => markedNumbers.has(num));

      if (colNumbers.length > 0 && colNumbers.length === markedInCol.length) {
        const columnNames = ['1-9', '10-19', '20-29', '30-39', '40-49', '50-59', '60-69', '70-79', '80-90'];
        patterns.push(`📊 Column ${columnNames[col]}`);
      }
    }

    // 5. FOUR CORNERS - All corner numbers marked
    const cornerPositions = [
      { row: 0, col: 0, name: 'Top-Left' },
      { row: 0, col: 8, name: 'Top-Right' },
      { row: 2, col: 0, name: 'Bottom-Left' },
      { row: 2, col: 8, name: 'Bottom-Right' },
    ];

    const availableCorners = cornerPositions.filter(pos => grid[pos.row][pos.col] !== null);
    const markedCorners = availableCorners.filter(pos => isValidlyMarked(grid[pos.row][pos.col]));

    if (availableCorners.length >= 3 && markedCorners.length === availableCorners.length) {
      patterns.push('🔸 Four Corners');
    }

    // 6. DIAGONAL PATTERNS
    // Top-left to bottom-right diagonal
    const mainDiagonal = [grid[0][0], grid[1][4], grid[2][8]].filter(cell => cell !== null) as number[];
    const markedMainDiag = mainDiagonal.filter(num => markedNumbers.has(num));
    if (mainDiagonal.length === markedMainDiag.length && mainDiagonal.length >= 2) {
      patterns.push('↘️ Main Diagonal');
    }

    // Top-right to bottom-left diagonal
    const antiDiagonal = [grid[0][8], grid[1][4], grid[2][0]].filter(cell => cell !== null) as number[];
    const markedAntiDiag = antiDiagonal.filter(num => markedNumbers.has(num));
    if (antiDiagonal.length === markedAntiDiag.length && antiDiagonal.length >= 2) {
      patterns.push('↙️ Anti Diagonal');
    }

    // 7. PYRAMID PATTERNS
    // Top pyramid (row 1 + middle of row 2)
    const topPyramid = [...grid[0].filter(cell => cell !== null), grid[1][4]].filter(cell => cell !== null) as number[];
    const markedTopPyramid = topPyramid.filter(num => markedNumbers.has(num));
    if (topPyramid.length === markedTopPyramid.length && topPyramid.length >= 4) {
      patterns.push('🔺 Top Pyramid');
    }

    // 8. SPECIFIC TAMBOLA PATTERNS

    // Early Seven (First 7 numbers)
    if (markedCount === 7 && calledNumbers.length <= 25) {
      patterns.push('🎯 Early Seven');
    }

    // Lucky Seven (Any 7 numbers in specific formation)
    if (markedCount === 7) {
      patterns.push('🍀 Lucky Seven');
    }

    // Star Pattern (center + 4 corners if available)
    const centerCell = grid[1][4];
    const starPattern = [centerCell, grid[0][0], grid[0][8], grid[2][0], grid[2][8]].filter(cell => cell !== null) as number[];
    const markedStar = starPattern.filter(num => markedNumbers.has(num));
    if (starPattern.length === markedStar.length && starPattern.length >= 3) {
      patterns.push('⭐ Star Pattern');
    }

    // 9. NUMBER-SPECIFIC PATTERNS

    // All numbers ending in same digit
    const numbersByLastDigit: { [key: number]: number[] } = {};
    allNumbers.forEach((num) => {
      const lastDigit = num % 10;
      if (!numbersByLastDigit[lastDigit]) {
        numbersByLastDigit[lastDigit] = [];
      }
      numbersByLastDigit[lastDigit].push(num);
    });

    Object.entries(numbersByLastDigit).forEach(([digit, nums]) => {
      const markedWithSameEnding = nums.filter(num => markedNumbers.has(num));
      if (nums.length === markedWithSameEnding.length && nums.length >= 3) {
        patterns.push(`🎲 All ${digit}'s`);
      }
    });

    // 10. BONUS PATTERNS

    // Quick Five (5 numbers in first 10 calls)
    if (markedCount >= 5 && calledNumbers.length <= 10) {
      patterns.push('⚡ Lightning Fast');
    }

    // Steady Progress (More than 10 numbers marked)
    if (markedCount >= 10) {
      patterns.push('📈 Steady Progress');
    }

    // Almost There (14 numbers marked)
    if (markedCount === 14) {
      patterns.push('🎯 Almost Full House');
    }

    return [...new Set(patterns)]; // Remove duplicates
  }, [calledNumbers.length]);

  // Enhanced win notification with comprehensive celebrations
  const showWinNotification = useCallback((patterns: string[], ticketId: string) => {
    // Determine celebration intensity based on pattern importance
    const getPatternLevel = (pattern: string): 'low' | 'medium' | 'high' | 'jackpot' => {
      if (pattern.includes('Full House')) {
        return 'jackpot';
      }
      if (pattern.includes('Line') || pattern.includes('Four Corners')) {
        return 'high';
      }
      if (pattern.includes('Column') || pattern.includes('Diagonal')) {
        return 'medium';
      }
      return 'low';
    };

    const maxLevel = patterns.reduce((max, pattern) => {
      const level = getPatternLevel(pattern);
      const levels = { low: 1, medium: 2, high: 3, jackpot: 4 };
      return levels[level] > levels[max] ? level : max;
    }, 'low' as 'low' | 'medium' | 'high' | 'jackpot');

    // Progressive haptic feedback based on win importance
    if ('vibrate' in navigator) {
      const vibrations = {
        low: [100, 50, 100],
        medium: [150, 75, 150, 75, 150],
        high: [200, 100, 200, 100, 200, 100, 200],
        jackpot: [300, 150, 300, 150, 300, 150, 300, 150, 500],
      };
      navigator.vibrate(vibrations[maxLevel]);
    }

    // Enhanced visual celebrations
    const ticketElement = document.querySelector(`[data-ticket-id="${ticketId}"]`);
    if (ticketElement) {
      // Remove any existing animation classes
      ticketElement.classList.remove('animate-bounce', 'animate-pulse', 'ring-4', 'ring-green-400', 'ring-yellow-400', 'ring-purple-500', 'ring-rainbow');

      // Apply celebration based on win level
      const celebrations = {
        low: ['animate-pulse', 'ring-2', 'ring-green-400'],
        medium: ['animate-bounce', 'ring-3', 'ring-yellow-400'],
        high: ['animate-bounce', 'ring-4', 'ring-purple-500'],
        jackpot: ['animate-bounce', 'ring-4', 'ring-rainbow', 'bg-gradient-to-r', 'from-purple-400', 'via-pink-500', 'to-red-500'],
      };

      ticketElement.classList.add(...celebrations[maxLevel]);

      // Duration based on importance
      const durations = { low: 2000, medium: 3000, high: 4000, jackpot: 6000 };
      setTimeout(() => {
        ticketElement.classList.remove(...celebrations[maxLevel]);
      }, durations[maxLevel]);
    }

    // Enhanced console notification with emojis and details
    const patternEmojis = {
      'Full House': '🏆',
      'Line': '📏',
      'Four Corners': '🔸',
      'Column': '📊',
      'Diagonal': '↗️',
      'Early Five': '⚡',
      'Star': '⭐',
      'Pyramid': '🔺',
    };

    console.group(`🎉 WIN CELEBRATION - Ticket ${ticketId.slice(-4)}`);
    console.log(`🎯 Level: ${maxLevel.toUpperCase()}`);
    console.log(`📋 Patterns Achieved (${patterns.length}):`);
    patterns.forEach((pattern, index) => {
      const emoji = Object.entries(patternEmojis).find(([key]) => pattern.includes(key))?.[1] || '🎊';
      console.log(`  ${index + 1}. ${emoji} ${pattern}`);
    });
    console.log(`⏰ Called Numbers: ${calledNumbers.length}/90`);
    console.log(`🎲 Current Number: ${currentNumber}`);
    console.groupEnd();

    // Voice announcement for major wins
    if (maxLevel === 'high' || maxLevel === 'jackpot') {
      try {
        const announcement = maxLevel === 'jackpot'
          ? `Congratulations! Full House achieved on ticket ${ticketId.slice(-4)}!`
          : `Excellent! ${patterns[0]} achieved!`;

        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(announcement);
          utterance.rate = 0.9;
          utterance.pitch = 1.2;
          speechSynthesis.speak(utterance);
        }
      } catch (error) {
        console.warn('Voice announcement failed:', error);
      }
    }

    // Browser notification for jackpot wins
    if (maxLevel === 'jackpot' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('🏆 TAMBOLA JACKPOT!', {
          body: `Full House achieved! Ticket ${ticketId.slice(-4)}`,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
        });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then((permission) => {
          if (permission === 'granted') {
            new Notification('🏆 TAMBOLA JACKPOT!', {
              body: `Full House achieved! Ticket ${ticketId.slice(-4)}`,
              icon: '/favicon.ico',
              badge: '/favicon.ico',
            });
          }
        });
      }
    }

    // Confetti effect for jackpot (if available)
    if (maxLevel === 'jackpot' && typeof window !== 'undefined') {
      // Simple confetti effect using CSS animations
      const createConfetti = () => {
        for (let i = 0; i < 50; i++) {
          const confetti = document.createElement('div');
          confetti.className = 'confetti';
          confetti.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: hsl(${Math.random() * 360}deg, 70%, 60%);
            left: ${Math.random() * 100}vw;
            top: -10px;
            z-index: 10000;
            pointer-events: none;
            animation: confetti-fall 3s linear forwards;
          `;
          document.body.appendChild(confetti);

          setTimeout(() => {
            document.body.removeChild(confetti);
          }, 3000);
        }
      };

      // Add confetti CSS if not exists
      if (!document.querySelector('#confetti-styles')) {
        const style = document.createElement('style');
        style.id = 'confetti-styles';
        style.textContent = `
          @keyframes confetti-fall {
            0% { transform: translateY(-10px) rotateX(0deg) rotateY(0deg); }
            100% { transform: translateY(100vh) rotateX(360deg) rotateY(360deg); }
          }
        `;
        document.head.appendChild(style);
      }

      createConfetti();
    }
  }, [calledNumbers.length, currentNumber]);

  // Auto-select numbers on tickets when called with real-time win detection
  useEffect(() => {
    if (autoSelect && currentNumber && playerTickets.length > 0) {
      setPlayerTickets(prev => prev.map((ticket) => {
        // Check if this number exists on the ticket
        const hasNumber = ticket.grid.some(row => row.includes(currentNumber));
        if (hasNumber) {
          const newMarkedNumbers = new Set(ticket.markedNumbers);
          newMarkedNumbers.add(currentNumber);

          // Check for winning patterns
          const updatedTicket = { ...ticket, markedNumbers: newMarkedNumbers };
          const patterns = detectWinningPatterns(updatedTicket);

          if (patterns.length > 0) {
            // Trigger celebration animation and sound
            setTimeout(() => {
              showWinNotification(patterns, ticket.id);
            }, 500);
          }

          return updatedTicket;
        }
        return ticket;
      }));
    }
  }, [currentNumber, autoSelect, playerTickets.length, detectWinningPatterns, showWinNotification]);

  const pickNextNumber = useCallback(async () => {
    if (calledNumbers.length >= 90) {
      return;
    } // All numbers called

    // Auto-generate ticket if user doesn't have any
    if (playerTickets.length === 0) {
      console.log('🎫 Auto-generating ticket for user...');
      const autoTickets = ticketGeneratorRef.current.generateTickets(1, {});
      const autoPlayerTickets: PlayerTicket[] = autoTickets.map(ticket => ({
        ...ticket,
        id: ticket.id,
        markedNumbers: new Set<number>(),
      }));
      setPlayerTickets(autoPlayerTickets);

      // Show a brief notification (optional)
      if ('vibrate' in navigator) {
        navigator.vibrate([50, 100, 50]);
      }
    }

    setIsPickingNumber(true);

    try {
      // Add a slight delay for better UX
      await new Promise(resolve => setTimeout(resolve, 300));

      const nextNumber = numberPickerRef.current.pickNext();

      if (nextNumber !== null) {
        setCurrentNumber(nextNumber);
        setCalledNumbers(prev => [...prev, nextNumber]);
        setGameStarted(true);

        // Voice announcement
        await voiceSystem.announceNumber(nextNumber);

        // Haptic feedback
        if ('vibrate' in navigator) {
          navigator.vibrate([100, 50, 100]);
        }
      }
    } catch (error) {
      console.error('Error picking number:', error);
    } finally {
      setIsPickingNumber(false);
    }
  }, [calledNumbers.length, voiceSystem, playerTickets.length]);

  // Start/Stop auto-picking
  useEffect(() => {
    if (isAutoPicking && gameStarted) {
      autoPickIntervalRef.current = setInterval(() => {
        pickNextNumber();
      }, autoPickSpeed * 1000);
    } else {
      if (autoPickIntervalRef.current) {
        clearInterval(autoPickIntervalRef.current);
      }
    }

    return () => {
      if (autoPickIntervalRef.current) {
        clearInterval(autoPickIntervalRef.current);
      }
    };
  }, [isAutoPicking, autoPickSpeed, gameStarted, pickNextNumber]);

  const resetGame = useCallback(() => {
    numberPickerRef.current.reset();
    setCurrentNumber(null);
    setCalledNumbers([]);
    setGameStarted(false);
    setSearchTerm('');
    // Reset all ticket markings
    setPlayerTickets(prev => prev.map(ticket => ({
      ...ticket,
      markedNumbers: new Set<number>(),
    })));
  }, []);

  const filteredNumbers = useCallback(() => {
    if (!searchTerm) {
      return calledNumbers;
    }
    return calledNumbers.filter(num =>
      num.toString().includes(searchTerm),
    );
  }, [calledNumbers, searchTerm]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.code === 'Space' && !isPickingNumber && calledNumbers.length < 90) {
        event.preventDefault();
        pickNextNumber();
      } else if (event.code === 'KeyR' && event.ctrlKey) {
        event.preventDefault();
        resetGame();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [pickNextNumber, resetGame, isPickingNumber, calledNumbers.length]);

  return (
    <div className="flex h-full w-full bg-white transition-colors duration-300 dark:bg-gray-900">
      {/* Multiplayer Sidebar */}
      <aside className="w-80 flex-shrink-0 overflow-y-auto border-r border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
        <div className="flex flex-col space-y-3 border-b border-gray-200 p-4 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-gray-900 dark:text-white">🏠 Multiplayer Room</span>
            <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-300">
              {multiplayerPlayers.length + 1}
              {' '}
              online
            </span>
          </div>
          <div className="flex items-center justify-between space-x-2">
            <span className="rounded-md bg-gray-200 px-3 py-1 font-mono text-xs text-gray-700 dark:bg-gray-700 dark:text-gray-300">
              Room Code:
              {' '}
              <span className="font-bold text-purple-600 dark:text-purple-400">{roomCode}</span>
            </span>
            <button
              onClick={() => navigator.clipboard.writeText(roomCode)}
              className="rounded-md bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-600 transition-colors hover:bg-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:hover:bg-purple-800"
            >
              Copy
            </button>
          </div>
          <button
            onClick={addMockPlayer}
            className="w-full rounded-md bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
          >
            + Add Player (Mock)
          </button>
        </div>

        <div className="space-y-4 p-4">
          {/* Current Player (Host) */}
          <div className="rounded-xl border-2 border-purple-300 bg-purple-50 p-3 shadow-sm dark:border-purple-700 dark:bg-purple-900/20">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-lg">{currentPlayer.avatar}</span>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-purple-700 dark:text-purple-300">
                    {currentPlayer.name}
                  </span>
                  <span className="text-xs text-purple-600 dark:text-purple-400">
                    Host •
                    {currentPlayer.stats.totalWins}
                    {' '}
                    wins
                  </span>
                </div>
              </div>
              <div className="h-2 w-2 animate-pulse rounded-full bg-green-500"></div>
            </div>

            {/* Host's tickets mini-preview */}
            {playerTickets.length > 0 && (
              <div className="space-y-2">
                {playerTickets.slice(0, 2).map((ticket, index) => {
                  const patterns = detectWinningPatterns(ticket);
                  return (
                    <div key={ticket.id} className="">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-purple-600 dark:text-purple-400">
                          Ticket #
                          {index + 1}
                        </span>
                        {patterns.length > 0 && (
                          <span className="font-medium text-green-600 dark:text-green-400">
                            {patterns[0]}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-9 gap-[2px]">
                        {ticket.grid.flat().map((cell, idx) => {
                          if (cell === null) {
                            return <div key={idx} className="aspect-square" />;
                          }
                          const isMarked = ticket.markedNumbers.has(cell);
                          const isCurrent = currentNumber === cell;
                          return (
                            <div
                              key={idx}
                              className={`flex aspect-square items-center justify-center rounded-sm text-[9px] transition-colors duration-300 select-none
                                ${isCurrent
                              ? 'bg-purple-500 text-white ring-1 ring-purple-300'
                              : isMarked
                                ? 'bg-green-600 text-white'
                                : 'bg-gray-100 text-gray-700 dark:bg-gray-600 dark:text-gray-300'}`}
                            >
                              {cell}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
                {playerTickets.length > 2 && (
                  <div className="text-center text-xs font-medium text-purple-600 dark:text-purple-400">
                    +
                    {playerTickets.length - 2}
                    {' '}
                    more tickets
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Other Players */}
          {multiplayerPlayers.map((player) => {
            const patterns = player.tickets.length > 0 ? detectWinningPatterns(player.tickets[0]) : [];
            return (
              <div
                key={player.id}
                className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md dark:border-gray-600 dark:bg-gray-700"
              >
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{player.avatar}</span>
                    <div className="flex flex-col">
                      <span className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {player.name}
                      </span>
                      <span className="text-xs text-gray-600 dark:text-gray-400">
                        {player.stats.totalWins}
                        {' '}
                        wins
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    {patterns.length > 0 && (
                      <span className="text-xs font-medium text-green-600 dark:text-green-400">
                        🎉
                      </span>
                    )}
                    <div className={`h-2 w-2 rounded-full ${player.isOnline ? 'animate-pulse bg-green-500' : 'bg-gray-400'}`}></div>
                  </div>
                </div>

                {/* Player's ticket preview */}
                {player.tickets.length > 0 && (
                  <div className="">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-gray-600 dark:text-gray-400">
                        Ticket #
                        {player.tickets[0].id.slice(-4)}
                      </span>
                      {patterns.length > 0 && (
                        <span className="font-medium text-green-600 dark:text-green-400">
                          {patterns.join(', ')}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-9 gap-[2px]">
                      {player.tickets[0].grid.flat().map((cell, idx) => {
                        if (cell === null) {
                          return <div key={idx} className="aspect-square" />;
                        }
                        const isMarked = player.tickets[0].markedNumbers.has(cell);
                        const isCurrent = currentNumber === cell;
                        return (
                          <div
                            key={idx}
                            className={`flex aspect-square items-center justify-center rounded-sm text-[9px] transition-colors duration-300 select-none
                              ${isCurrent
                            ? 'bg-purple-500 text-white ring-1 ring-purple-300'
                            : isMarked
                              ? 'bg-green-500 text-white'
                              : 'bg-gray-50 text-gray-700 dark:bg-gray-600 dark:text-gray-300'}`}
                          >
                            {cell}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main Game Content */}
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <div className="sticky top-0 z-40 border-b border-gray-100 bg-white/80 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-900/80">
          <div className="w-full px-6 py-4">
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
                  {gameStarted ? `Round ${calledNumbers.length + 1}` : 'Tambola Game Room'}
                </h2>
              </div>
              <button
                onClick={resetGame}
                className="rounded-lg p-2 text-gray-600 transition-all duration-200 hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                aria-label="Reset game"
                title="Reset Game (Ctrl+R)"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <polyline points="1,4 1,10 7,10" />
                  <polyline points="23,20 23,14 17,14" />
                  <path d="m20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4-4.64 4.36A9 9 0 0 1 3.51 15" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-6xl space-y-8 px-6 py-8">
          {/* In-Page Ticket Creator and Game Controls */}
          <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
              {/* Ticket Generation Form */}
              <div className="space-y-3">
                <label htmlFor="ticket-quantity" className="block text-sm font-medium text-gray-700 dark:text-gray-300">🎫 Create Your Tickets</label>
                <div className="flex items-center space-x-3">
                  <input
                    type="number"
                    id="ticket-quantity"
                    defaultValue={1}
                    min="1"
                    max="6"
                    className="w-20 rounded-xl border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:ring-2 focus:ring-purple-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                  <button
                    onClick={() => {
                      const quantity = Number.parseInt((document.getElementById('ticket-quantity') as HTMLInputElement).value, 10);
                      generatePlayerTickets(quantity);
                    }}
                    className="flex items-center space-x-2 rounded-xl bg-purple-600 px-5 py-2 font-medium text-white shadow-sm transition-all duration-200 hover:bg-purple-700 hover:shadow-md"
                  >
                    <span>Generate</span>
                  </button>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Generate 1-6 tickets to start playing.</p>
              </div>

              {/* Auto-Pick Controls */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">⚙️ Game Settings</label>
                <div className="space-y-3">
                  <div className="flex items-center space-x-4">
                    <label className="flex cursor-pointer items-center space-x-2 text-gray-700 dark:text-gray-300">
                      <input
                        type="checkbox"
                        checked={autoSelect}
                        onChange={e => setAutoSelect(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                      <span className="text-sm">Auto-mark tickets</span>
                    </label>
                  </div>
                  <div className="flex items-center space-x-4">
                    <label className="flex cursor-pointer items-center space-x-2 text-gray-700 dark:text-gray-300">
                      <input
                        type="checkbox"
                        checked={isAutoPicking}
                        onChange={e => setIsAutoPicking(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                      />
                      <span className="text-sm">Auto-pick numbers</span>
                    </label>
                    {isAutoPicking && (
                      <div className="flex items-center space-x-2">
                        <input
                          type="range"
                          min="2"
                          max="10"
                          step="1"
                          value={autoPickSpeed}
                          onChange={e => setAutoPickSpeed(Number.parseInt(e.target.value, 10))}
                          className="h-2 w-20 cursor-pointer appearance-none rounded-lg bg-gray-200 dark:bg-gray-600"
                        />
                        <span className="w-8 font-mono text-xs text-gray-600 dark:text-gray-400">
                          {autoPickSpeed}
                          s
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Configure your game preferences and pacing.</p>
              </div>
            </div>
          </div>

          {/* Main Game Layout */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
            {/* Left Column - Current Number & Controls */}
            <div className="space-y-6 lg:col-span-2">
              <div className="space-y-6 text-center">
                <div className="inline-flex h-40 w-40 transform items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-purple-600 shadow-2xl transition-transform duration-300 hover:scale-105">
                  <span
                    className={`text-5xl font-bold text-white transition-all duration-500 ${
                      currentNumber ? 'scale-100 animate-pulse' : 'scale-75 opacity-80'
                    }`}
                    role="status"
                    aria-live="polite"
                    aria-label={currentNumber ? `Current number: ${currentNumber}` : 'Game not started'}
                  >
                    {currentNumber || '▶'}
                  </span>
                </div>

                <button
                  onClick={pickNextNumber}
                  disabled={isPickingNumber || calledNumbers.length >= 90 || isAutoPicking}
                  title={playerTickets.length === 0 ? 'Will auto-generate a ticket for you' : isAutoPicking ? 'Auto-picking is active' : 'Pick next number'}
                  className="mx-auto flex min-w-[200px] transform items-center justify-center space-x-4 rounded-xl bg-purple-600 px-8 py-4 text-lg font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:bg-purple-700 hover:shadow-xl focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none disabled:transform-none disabled:cursor-not-allowed disabled:bg-gray-400 dark:focus:ring-offset-gray-900"
                >
                  {isPickingNumber && (
                    <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="m12 2a10 10 0 0 1 10 10h-2a8 8 0 0 0-8-8v-2z" />
                    </svg>
                  )}
                  <span>
                    {calledNumbers.length >= 90
                      ? '🎉 Complete!'
                      : isPickingNumber
                        ? 'Picking...'
                        : 'Pick Number'}
                  </span>
                  {!isPickingNumber && calledNumbers.length < 90 && (
                    <kbd className="rounded bg-white/20 px-3 py-1 font-mono text-xs">Space</kbd>
                  )}
                </button>

                {calledNumbers.length >= 90 && (
                  <div className="space-y-4 rounded-2xl border border-purple-200 bg-gradient-to-r from-purple-50 to-violet-50 p-6 text-center dark:border-purple-700 dark:from-purple-900/20 dark:to-violet-900/20">
                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-300">
                      🎊 Game Complete! 🎊
                    </div>
                    <p className="text-gray-600 dark:text-gray-400">
                      All 90 numbers have been called. Congratulations!
                    </p>
                    <button
                      onClick={resetGame}
                      className="rounded-lg bg-purple-600 px-6 py-2 font-medium text-white transition-colors hover:bg-purple-700"
                    >
                      🔄 New Game
                    </button>
                  </div>
                )}
              </div>

              {/* Enhanced Game Statistics */}
              {gameStarted && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="rounded-xl border border-gray-200 bg-white p-4 text-center transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
                    <div className="animate-pulse text-3xl font-bold text-purple-600 dark:text-purple-400">
                      {calledNumbers.length}
                    </div>
                    <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Called</div>
                    <div className="mt-2 h-2 w-full rounded-full bg-gray-200 dark:bg-gray-600">
                      <div
                        className="h-2 rounded-full bg-purple-600 transition-all duration-500"
                        style={{ width: `${(calledNumbers.length / 90) * 100}%` }}
                      >
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-white p-4 text-center transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
                    <div className="text-3xl font-bold text-orange-500 dark:text-orange-400">
                      {90 - calledNumbers.length}
                    </div>
                    <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Remaining</div>
                    <div className="mt-1 text-xs text-gray-500">
                      {Math.ceil((90 - calledNumbers.length) / 5)}
                      {' '}
                      more rounds
                    </div>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-white p-4 text-center transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
                    <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                      {Math.round((calledNumbers.length / 90) * 100)}
                      %
                    </div>
                    <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Progress</div>
                    <div className="mt-1 text-xs text-gray-500">
                      {calledNumbers.length > 45 ? '🔥 Halfway+' : '⚡ Getting started'}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Compact Tambola Board */}
            <div className="space-y-4 lg:col-span-2">
              <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <h3 className="text-md mb-3 flex items-center justify-center space-x-2 text-center font-semibold text-gray-900 dark:text-white">
                  <span>🎯</span>
                  <span>Tambola Board</span>
                  <span className="rounded-full bg-purple-100 px-2 py-1 text-xs text-purple-600 dark:bg-purple-900/30 dark:text-purple-300">
                    1-90
                  </span>
                </h3>

                <div className="mx-auto grid max-w-md grid-cols-9 gap-1.5">
                  {fullBoard.map((number) => {
                    const isCalled = calledNumbers.includes(number);
                    const isCurrent = currentNumber === number;

                    return (
                      <div
                        key={number}
                        className={`
                        flex aspect-square cursor-default items-center justify-center rounded-md text-xs font-bold transition-all duration-300
                        ${isCurrent
                        ? 'scale-110 animate-bounce bg-purple-500 text-white shadow-lg ring-2 ring-purple-300'
                        : isCalled
                          ? 'bg-purple-100 text-purple-700 shadow-sm dark:bg-purple-900/40 dark:text-purple-300'
                          : 'bg-gray-50 text-gray-500 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-600'
                      }
                      `}
                        title={`Number ${number} ${isCalled ? '(Called)' : ''} ${isCurrent ? '(Current)' : ''}`}
                      >
                        {number}
                      </div>
                    );
                  })}
                </div>

                {/* Quick Stats */}
                <div className="mt-3 flex justify-between px-2 text-xs text-gray-500 dark:text-gray-400">
                  <span>
                    🎲 Next:
                    {calledNumbers.length < 90 ? '?' : 'Done'}
                  </span>
                  <span>
                    📊
                    {calledNumbers.length}
                    /90
                  </span>
                  <span>
                    ⏱️
                    {Math.floor(calledNumbers.length / 2)}
                    {' '}
                    min
                  </span>
                </div>
              </div>

              {/* Last 5 Numbers Called */}
              {calledNumbers.length > 0 && (
                <div className="rounded-xl border border-purple-100 bg-gradient-to-r from-purple-50 to-violet-50 p-4 dark:border-purple-800 dark:from-purple-900/10 dark:to-violet-900/10">
                  <h4 className="mb-2 flex items-center space-x-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
                    <span>⏮️</span>
                    <span>Recent Numbers</span>
                  </h4>
                  <div className="flex space-x-2 overflow-x-auto">
                    {calledNumbers.slice(-8).reverse().map((num, index) => (
                      <div
                        key={num}
                        className={`
                        flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-all duration-200
                        ${index === 0
                        ? 'bg-purple-500 text-white shadow-md ring-2 ring-purple-300'
                        : 'border border-gray-200 bg-white text-gray-700 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200'
                      }
                      `}
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        {num}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Player Tickets */}
          {playerTickets.length > 0 && (
            <div className="space-y-6">
              <h3 className="text-center font-['Playfair_Display'] text-xl font-medium text-gray-900 dark:text-white">
                Your Tickets (
                {playerTickets.length}
                )
              </h3>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {playerTickets.map(ticket => (
                  <div
                    key={ticket.id}
                    data-ticket-id={ticket.id}
                    className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 dark:border-gray-700 dark:bg-gray-800"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                        Ticket #
                        {ticket.id.slice(-4)}
                      </h4>
                      <button
                        onClick={() => removeTicket(ticket.id)}
                        className="text-gray-400 transition-colors duration-200 hover:text-red-500"
                        aria-label="Remove ticket"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>

                    {/* Ticket Grid */}
                    <div className="space-y-1">
                      {ticket.grid.map((row, rowIndex) => (
                        <div key={rowIndex} className="grid grid-cols-9 gap-1">
                          {row.map((cell, colIndex) => {
                            if (cell === null) {
                              return <div key={colIndex} className="aspect-square" />;
                            }

                            const isMarked = ticket.markedNumbers.has(cell);
                            const isCurrent = currentNumber === cell;

                            return (
                              <button
                                key={colIndex}
                                onClick={() => toggleNumberOnTicket(ticket.id, cell)}
                                className={`
                                flex aspect-square items-center justify-center rounded text-xs font-medium transition-all duration-200
                                ${isCurrent
                                ? 'scale-105 bg-purple-500 text-white shadow-md ring-2 ring-purple-300'
                                : isMarked
                                  ? 'bg-green-500 text-white'
                                  : 'bg-gray-100 text-gray-900 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600'
                              }
                              `}
                              >
                                {cell}
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 text-center text-xs text-gray-500 dark:text-gray-400">
                      {ticket.markedNumbers.size}
                      /15 marked
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Game Statistics */}
          {gameStarted && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-gray-200 bg-white p-4 text-center dark:border-gray-700 dark:bg-gray-800">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {calledNumbers.length}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Numbers Called</div>
              </div>
              <div className="rounded-xl border border-gray-200 bg-white p-4 text-center dark:border-gray-700 dark:bg-gray-800">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {90 - calledNumbers.length}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Remaining</div>
              </div>
              <div className="rounded-xl border border-gray-200 bg-white p-4 text-center dark:border-gray-700 dark:bg-gray-800">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {Math.round((calledNumbers.length / 90) * 100)}
                  %
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Progress</div>
              </div>
            </div>
          )}

          {/* Called Numbers History */}
          {calledNumbers.length > 0 && (
            <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  Called Numbers
                </h3>
                <div className="flex items-center space-x-4">
                  <input
                    type="text"
                    placeholder="Search numbers..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-500 focus:border-transparent focus:ring-2 focus:ring-purple-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
                    aria-label="Search called numbers"
                  />
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {filteredNumbers().length}
                    {' '}
                    /
                    {calledNumbers.length}
                  </span>
                </div>
              </div>

              {/* Numbers Grid */}
              <div className="grid grid-cols-6 gap-2 sm:grid-cols-9 md:grid-cols-10">
                {filteredNumbers().map((number, index) => (
                  <div
                    key={number}
                    className={`
                    flex aspect-square items-center justify-center rounded-lg text-sm font-medium transition-all duration-200
                    ${number === currentNumber
                    ? 'scale-110 bg-purple-500 text-white shadow-lg ring-2 ring-purple-300 ring-offset-2 ring-offset-white dark:ring-offset-gray-800'
                    : 'bg-purple-100 text-purple-700 hover:bg-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:hover:bg-purple-900/50'
                  }
                  `}
                    style={{
                      animationDelay: `${index * 50}ms`,
                      animation: number === currentNumber ? 'pulse 1s ease-in-out' : undefined,
                    }}
                  >
                    {number}
                  </div>
                ))}
              </div>

              {calledNumbers.length === 0 && (
                <div className="py-8 text-center text-gray-500 dark:text-gray-400">
                  No numbers called yet. Click "Pick Number" to start!
                </div>
              )}

              {searchTerm && filteredNumbers().length === 0 && calledNumbers.length > 0 && (
                <div className="py-8 text-center text-gray-500 dark:text-gray-400">
                  No numbers match your search.
                </div>
              )}
            </div>
          )}

          {/* Game Instructions */}
          {!gameStarted && (
            <div className="space-y-4 text-center">
              <h3 className="font-['Playfair_Display'] text-xl font-medium text-gray-900 dark:text-white">
                How to Play
              </h3>
              <div className="mx-auto max-w-2xl space-y-3 text-gray-600 dark:text-gray-400">
                <div className="flex items-center justify-center space-x-3">
                  <kbd className="rounded bg-gray-200 px-3 py-1 text-xs dark:bg-gray-700">Space</kbd>
                  <span>Pick next number</span>
                </div>
                <div className="flex items-center justify-center space-x-3">
                  <kbd className="rounded bg-gray-200 px-3 py-1 text-xs dark:bg-gray-700">Ctrl+R</kbd>
                  <span>Reset game</span>
                </div>
                <p className="text-sm">
                  Voice announcements will be played automatically in your selected language.
                  Configure settings from the main menu.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Voice Subtitles */}
      <div
        id="voice-subtitles"
        className="pointer-events-none fixed bottom-6 left-1/2 -translate-x-1/2 transform rounded-lg bg-black/80 px-4 py-2 text-white opacity-0 shadow-lg transition-opacity duration-300"
        role="status"
        aria-live="polite"
      >
        <span id="subtitle-text"></span>
      </div>
    </div>
  );
}
