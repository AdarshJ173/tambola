'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { TambolaGame } from '@/components/tambola/TambolaGame';
import { TambolaSettings } from '@/components/tambola/TambolaSettings';
import { TambolaTicketGenerator } from '@/components/tambola/TambolaTicketGenerator';
import { SerenityMode } from '@/lib/tambola/SerenityMode';
import { VoiceSystem } from '@/lib/tambola/VoiceSystem';

function TambolaPageContent() {
  const searchParams = useSearchParams();
  const initialScreen = searchParams?.get('screen') as 'home' | 'generator' | 'game' | 'settings' || 'home';

  const [activeScreen, setActiveScreen] = useState<'home' | 'generator' | 'game' | 'settings'>(initialScreen);
  const [darkMode, setDarkMode] = useState(false);
  const [voiceSystem] = useState(() => new VoiceSystem());
  const [serenityMode] = useState(() => new SerenityMode());

  useEffect(() => {
    // Initialize theme from localStorage
    const savedTheme = localStorage.getItem('tambola-theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setDarkMode((prev) => {
      const newValue = !prev;
      localStorage.setItem('tambola-theme', newValue ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', newValue);
      return newValue;
    });
  }, []);

  const navigateToScreen = useCallback((screen: typeof activeScreen) => {
    setActiveScreen(screen);
  }, []);

  return (
    <div className="fixed inset-0 h-full w-full overflow-auto bg-white transition-colors duration-300 dark:bg-gray-900">
      {/* Navigation Header */}
      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-900/80">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Home Button */}
            <button
              onClick={() => window.location.href = '/'}
              className="rounded-lg p-2 text-gray-700 transition-all duration-200 hover:bg-purple-50 hover:text-purple-600 dark:text-gray-300 dark:hover:bg-purple-900/20 dark:hover:text-purple-400"
              aria-label="Back to Ready to Play Tambola"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9,22 9,12 15,12 15,22" />
              </svg>
            </button>

            {/* App Title */}
            <h1 className="font-['Playfair_Display'] text-xl font-medium text-gray-900 dark:text-white">
              Tambola
            </h1>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => navigateToScreen('settings')}
                className="rounded-lg p-2 text-gray-700 transition-all duration-200 hover:bg-purple-50 hover:text-purple-600 dark:text-gray-300 dark:hover:bg-purple-900/20 dark:hover:text-purple-400"
                aria-label="Settings"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="3" />
                  <path d="m12 1 1.27 4.22a2 2 0 0 0 1.87 1.36h4.43l-3.58 2.6a2 2 0 0 0-.73 2.24L17.5 16l-3.58-2.6a2 2 0 0 0-2.34 0L7.5 16l1.34-4.58a2 2 0 0 0-.73-2.24L4.53 6.58h4.43a2 2 0 0 0 1.87-1.36L12 1z" />
                </svg>
              </button>

              <button
                onClick={toggleTheme}
                className="rounded-lg p-2 text-gray-700 transition-all duration-200 hover:bg-purple-50 hover:text-purple-600 dark:text-gray-300 dark:hover:bg-purple-900/20 dark:hover:text-purple-400"
                aria-label="Toggle theme"
              >
                {darkMode
                  ? (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="5" />
                        <line x1="12" y1="1" x2="12" y2="3" />
                        <line x1="12" y1="21" x2="12" y2="23" />
                        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                        <line x1="1" y1="12" x2="3" y2="12" />
                        <line x1="21" y1="12" x2="23" y2="12" />
                        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                      </svg>
                    )
                  : (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                      </svg>
                    )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="min-h-screen">
        {activeScreen === 'home' && (
          <HomeScreen onNavigate={navigateToScreen} />
        )}
        {activeScreen === 'generator' && (
          <TambolaTicketGenerator onBack={() => window.location.href = '/'} />
        )}
        {activeScreen === 'game' && (
          <TambolaGame
            onBack={() => window.location.href = '/'}
            voiceSystem={voiceSystem}
          />
        )}
        {activeScreen === 'settings' && (
          <TambolaSettings
            onBack={() => window.location.href = '/'}
            voiceSystem={voiceSystem}
            serenityMode={serenityMode}
          />
        )}
      </main>

      {/* Serenity Mode Indicator */}
      <div className="fixed right-6 bottom-6 z-40">
        <div
          id="serenity-indicator"
          className="hidden h-3 w-3 animate-pulse rounded-full bg-purple-400 shadow-lg"
          title="Adaptive Serenity Mode active"
        />
      </div>
    </div>
  );
}

// Loading component
function TambolaLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-900">
      <div className="space-y-4 text-center">
        <div className="loading-spinner mx-auto"></div>
        <p className="text-gray-600 dark:text-gray-400">Loading Tambola...</p>
      </div>
    </div>
  );
}

// Main export with Suspense wrapper
export default function TambolaPage() {
  return (
    <Suspense fallback={<TambolaLoading />}>
      <TambolaPageContent />
    </Suspense>
  );
}

// Home Screen Component
function HomeScreen({ onNavigate }: { onNavigate: (screen: 'generator' | 'game' | 'settings') => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="mx-auto max-w-2xl space-y-12 text-center">
        {/* Hero Section */}
        <div className="space-y-6">
          <h2 className="font-['Playfair_Display'] text-4xl leading-tight font-medium text-gray-900 md:text-5xl dark:text-white">
            Welcome to Tambola
          </h2>
          <p className="mx-auto max-w-xl text-lg leading-relaxed text-gray-600 dark:text-gray-300">
            Experience the classic Indian housie game with modern elegance and intelligent features
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mx-auto flex max-w-md flex-col items-center justify-center gap-4 sm:flex-row">
          <button
            onClick={() => onNavigate('generator')}
            className="w-full transform rounded-xl bg-purple-600 px-8 py-4 font-medium text-white shadow-sm transition-all duration-200 hover:scale-105 hover:bg-purple-700 hover:shadow-lg focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none sm:w-auto dark:focus:ring-offset-gray-900"
          >
            Generate Tickets
          </button>
          <button
            onClick={() => onNavigate('game')}
            className="w-full transform rounded-xl border border-gray-300 bg-white px-8 py-4 font-medium text-gray-700 shadow-sm transition-all duration-200 hover:scale-105 hover:border-purple-300 hover:text-purple-600 hover:shadow-lg focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none sm:w-auto dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-purple-500 dark:hover:text-purple-400 dark:focus:ring-offset-gray-900"
          >
            Start Game
          </button>
        </div>

        {/* Feature Hints */}
        <div className="mx-auto grid max-w-3xl grid-cols-1 gap-6 pt-8 md:grid-cols-2">
          <div className="space-y-2 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
              <svg className="h-6 w-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <h3 className="font-medium text-gray-900 dark:text-white">Smart Tickets</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Create valid 9×3 tambola tickets with AI-powered customization and lucky number integration
            </p>
          </div>
          <div className="space-y-2 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
              <svg className="h-6 w-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <polygon points="23 7 16 12 23 17 23 7" />
                <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
              </svg>
            </div>
            <h3 className="font-medium text-gray-900 dark:text-white">Voice Announcements</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Multilingual voice calls in English, Hindi, and Telugu with cultural adaptations and AI commentary
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
