'use client';

import type { SerenityMode } from '@/lib/tambola/SerenityMode';
import type { VoiceSystem } from '@/lib/tambola/VoiceSystem';
import { useCallback, useEffect, useState } from 'react';

type TambolaSettingsProps = {
  onBack: () => void;
  voiceSystem: VoiceSystem;
  serenityMode: SerenityMode;
};

export function TambolaSettings({ onBack, voiceSystem, serenityMode }: TambolaSettingsProps) {
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceLanguage, setVoiceLanguage] = useState('en');
  const [voiceVolume, setVoiceVolume] = useState(80);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [serenityModeEnabled, setSerenityModeEnabled] = useState(false);
  const [autoMark, setAutoMark] = useState(false);
  const [hapticFeedback, setHapticFeedback] = useState(true);

  // Load settings from localStorage
  useEffect(() => {
    const loadSettings = () => {
      try {
        const savedSettings = localStorage.getItem('tambola-settings');
        if (savedSettings) {
          const settings = JSON.parse(savedSettings);
          setVoiceEnabled(settings.voiceEnabled ?? true);
          setVoiceLanguage(settings.voiceLanguage ?? 'en');
          setVoiceVolume(settings.voiceVolume ?? 80);
          setReducedMotion(settings.reducedMotion ?? false);
          setHighContrast(settings.highContrast ?? false);
          setSerenityModeEnabled(settings.serenityModeEnabled ?? false);
          setAutoMark(settings.autoMark ?? false);
          setHapticFeedback(settings.hapticFeedback ?? true);
        }

        // Check for system preferences
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          setReducedMotion(true);
        }
        if (window.matchMedia('(prefers-contrast: high)').matches) {
          setHighContrast(true);
        }
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    };

    loadSettings();
  }, []);

  // Save settings to localStorage
  const saveSettings = useCallback(() => {
    try {
      const settings = {
        voiceEnabled,
        voiceLanguage,
        voiceVolume,
        reducedMotion,
        highContrast,
        serenityModeEnabled,
        autoMark,
        hapticFeedback,
      };
      localStorage.setItem('tambola-settings', JSON.stringify(settings));

      // Apply settings to systems
      voiceSystem.setEnabled(voiceEnabled);
      voiceSystem.setLanguage(voiceLanguage);
      voiceSystem.setVolume(voiceVolume / 100);

      if (serenityModeEnabled) {
        serenityMode.enable();
      } else {
        serenityMode.disable();
      }

      // Apply accessibility settings
      document.documentElement.classList.toggle('reduce-motion', reducedMotion);
      document.documentElement.classList.toggle('high-contrast', highContrast);
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }, [voiceEnabled, voiceLanguage, voiceVolume, reducedMotion, highContrast, serenityModeEnabled, autoMark, hapticFeedback, voiceSystem, serenityMode]);

  // Auto-save when settings change
  useEffect(() => {
    saveSettings();
  }, [saveSettings]);

  const testVoiceAnnouncement = useCallback(async () => {
    await voiceSystem.announceNumber(42, true); // Force announcement for testing
  }, [voiceSystem]);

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
                Settings
              </h2>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl space-y-8 px-4 py-8">
        {/* Voice Settings */}
        <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Voice Announcements
            </h3>
            <button
              onClick={testVoiceAnnouncement}
              className="rounded-lg bg-purple-100 px-3 py-2 text-sm text-purple-700 transition-colors duration-200 hover:bg-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:hover:bg-purple-900/50"
            >
              Test Voice
            </button>
          </div>

          <div className="space-y-6">
            {/* Enable Voice */}
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Enable voice announcements
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Automatically announce called numbers
                </p>
              </div>
              <button
                onClick={() => setVoiceEnabled(!voiceEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none dark:focus:ring-offset-gray-800 ${
                  voiceEnabled ? 'bg-purple-600' : 'bg-gray-300 dark:bg-gray-600'
                }`}
                aria-pressed={voiceEnabled}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition-transform duration-200 ${
                    voiceEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Language Selection */}
            <div className="space-y-2">
              <label htmlFor="voice-language" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Language
              </label>
              <select
                id="voice-language"
                value={voiceLanguage}
                onChange={e => setVoiceLanguage(e.target.value)}
                disabled={!voiceEnabled}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-transparent focus:ring-2 focus:ring-purple-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="en">English</option>
                <option value="hi">Hindi (हिंदी)</option>
                <option value="te">Telugu (తెలుగు)</option>
              </select>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Numbers will be announced with cultural adaptations
              </p>
            </div>

            {/* Volume Control */}
            <div className="space-y-2">
              <label htmlFor="voice-volume" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Volume:
                {' '}
                {voiceVolume}
                %
              </label>
              <input
                type="range"
                id="voice-volume"
                min="0"
                max="100"
                value={voiceVolume}
                onChange={e => setVoiceVolume(Number.parseInt(e.target.value))}
                disabled={!voiceEnabled}
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-700"
                style={{
                  background: voiceEnabled
                    ? `linear-gradient(to right, #7c3aed 0%, #7c3aed ${voiceVolume}%, #e5e7eb ${voiceVolume}%, #e5e7eb 100%)`
                    : undefined,
                }}
              />
            </div>
          </div>
        </div>

        {/* Accessibility Settings */}
        <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Accessibility
          </h3>

          <div className="space-y-6">
            {/* Reduced Motion */}
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Reduce animations
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Minimize motion and transitions for comfort
                </p>
              </div>
              <button
                onClick={() => setReducedMotion(!reducedMotion)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none dark:focus:ring-offset-gray-800 ${
                  reducedMotion ? 'bg-purple-600' : 'bg-gray-300 dark:bg-gray-600'
                }`}
                aria-pressed={reducedMotion}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition-transform duration-200 ${
                    reducedMotion ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* High Contrast */}
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  High contrast mode
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Increase contrast for better visibility
                </p>
              </div>
              <button
                onClick={() => setHighContrast(!highContrast)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none dark:focus:ring-offset-gray-800 ${
                  highContrast ? 'bg-purple-600' : 'bg-gray-300 dark:bg-gray-600'
                }`}
                aria-pressed={highContrast}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition-transform duration-200 ${
                    highContrast ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Serenity Mode */}
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Adaptive Serenity Mode
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  AI-powered environment adaptation for optimal calm
                </p>
              </div>
              <button
                onClick={() => setSerenityModeEnabled(!serenityModeEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none dark:focus:ring-offset-gray-800 ${
                  serenityModeEnabled ? 'bg-purple-600' : 'bg-gray-300 dark:bg-gray-600'
                }`}
                aria-pressed={serenityModeEnabled}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition-transform duration-200 ${
                    serenityModeEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {serenityModeEnabled && (
              <div className="ml-4 rounded-lg border border-purple-200 bg-purple-50 p-4 dark:border-purple-800 dark:bg-purple-900/20">
                <div className="flex items-center space-x-2 text-sm text-purple-700 dark:text-purple-300">
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <span>Serenity Mode uses device sensors to adapt the interface. Grant permissions when prompted.</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Game Settings */}
        <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Game Preferences
          </h3>

          <div className="space-y-6">
            {/* Auto Mark */}
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Auto-mark numbers on tickets
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Automatically highlight called numbers on generated tickets
                </p>
              </div>
              <button
                onClick={() => setAutoMark(!autoMark)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none dark:focus:ring-offset-gray-800 ${
                  autoMark ? 'bg-purple-600' : 'bg-gray-300 dark:bg-gray-600'
                }`}
                aria-pressed={autoMark}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition-transform duration-200 ${
                    autoMark ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Haptic Feedback */}
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Haptic feedback (mobile)
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Vibration feedback for interactions on mobile devices
                </p>
              </div>
              <button
                onClick={() => setHapticFeedback(!hapticFeedback)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none dark:focus:ring-offset-gray-800 ${
                  hapticFeedback ? 'bg-purple-600' : 'bg-gray-300 dark:bg-gray-600'
                }`}
                aria-pressed={hapticFeedback}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition-transform duration-200 ${
                    hapticFeedback ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            About Tambola
          </h3>

          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <p>
              A minimalistic, intelligent Tambola (Housie) game designed with modern elegance and accessibility in mind.
            </p>
            <p>
              Features include AI-powered ticket generation, multilingual voice announcements, and adaptive serenity mode for optimal gaming experience.
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500">
              Tailored for Telangana traditions • Built with accessibility standards • Privacy-focused design
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
