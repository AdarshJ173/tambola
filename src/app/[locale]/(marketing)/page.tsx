'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

// Onboarding component
export default function TambolaOnboarding() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  // Check if user has already seen onboarding
  useEffect(() => {
    const onboarded = localStorage.getItem('tambola-onboarded');
    if (onboarded === 'true') {
      setHasSeenOnboarding(true);
      setIsReady(true);
    }
  }, []);

  const onboardingSteps = [
    {
      title: 'Welcome to Tambola',
      subtitle: 'Smart Housie Game',
      description: 'Experience the classic Indian game with modern elegance, AI features, and cultural authenticity.',
      icon: '🎯',
      gradient: 'from-purple-600 to-purple-800',
    },
    {
      title: 'Generate Smart Tickets',
      subtitle: 'AI-Powered Creation',
      description: 'Create valid 9×3 Tambola tickets with lucky number integration and cultural customization for Telangana traditions.',
      icon: '🎫',
      gradient: 'from-blue-600 to-blue-800',
    },
    {
      title: 'Smart Number Calling',
      subtitle: 'Voice Announcements',
      description: 'Enjoy clear voice announcements with cultural phrases and AI-powered commentary for an authentic experience.',
      icon: '🔊',
      gradient: 'from-green-600 to-green-800',
    },
    {
      title: 'Adaptive Serenity Mode',
      subtitle: 'Unique Innovation',
      description: 'AI adapts the interface using device sensors for optimal calm gaming experience based on your environment.',
      icon: '🧘',
      gradient: 'from-indigo-600 to-indigo-800',
    },
  ];

  useEffect(() => {
    // Only start timer if user hasn't seen onboarding
    if (!hasSeenOnboarding && !isReady) {
      const timer = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev < onboardingSteps.length - 1) {
            return prev + 1;
          } else {
            setIsReady(true);
            clearInterval(timer);
            return prev;
          }
        });
      }, 3000);

      return () => clearInterval(timer);
    }
  }, [hasSeenOnboarding, isReady, onboardingSteps.length]);

  const handleSkip = () => {
    setCurrentStep(onboardingSteps.length - 1);
    setIsReady(true);
  };

  const handleGetStarted = () => {
    // Store onboarding completion
    localStorage.setItem('tambola-onboarded', 'true');
  };

  if (isReady) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950">
        {/* Animated Background Elements */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-80 w-80 animate-pulse rounded-full bg-purple-300 opacity-20 mix-blend-multiply blur-xl filter dark:bg-purple-900 dark:mix-blend-screen"></div>
          <div className="animation-delay-2000 absolute -bottom-40 -left-40 h-80 w-80 animate-pulse rounded-full bg-indigo-300 opacity-20 mix-blend-multiply blur-xl filter dark:bg-indigo-900 dark:mix-blend-screen"></div>
          <div className="animation-delay-4000 absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 transform animate-pulse rounded-full bg-pink-300 opacity-10 mix-blend-multiply blur-xl filter dark:bg-pink-900 dark:mix-blend-screen"></div>
        </div>

        <div className="relative z-10 w-full px-4 pt-24 pb-20">
          {/* Hero Section */}
          <div className="mt-12 mb-32 text-center">
            <div className="relative mb-8">
              <div className="inline-block rounded-full border border-white/20 bg-white/60 p-4 shadow-2xl backdrop-blur-sm dark:border-gray-700/20 dark:bg-gray-800/60">
                <div className="animate-bounce text-6xl">🎯</div>
              </div>
            </div>

            <h1 className="mb-6 text-6xl font-extralight tracking-tight text-gray-900 md:text-8xl dark:text-white">
              <span className="block font-['Playfair_Display'] italic">Ready to</span>
              <span className="block bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 bg-clip-text font-medium tracking-wider text-transparent">PLAY</span>
              <span className="mt-2 block text-4xl font-light tracking-widest text-gray-700 md:text-5xl dark:text-gray-300">TAMBOLA</span>
            </h1>

            <p className="mx-auto mb-12 max-w-3xl text-xl leading-relaxed font-light text-gray-600 md:text-2xl dark:text-gray-300">
              Experience the timeless charm of India's beloved Housie game, reimagined with
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text font-medium text-transparent"> AI intelligence</span>
              {' '}
              and
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text font-medium text-transparent"> cultural authenticity</span>
            </p>

            {/* Quick Start Button */}
            <div className="mb-16">
              <Link href="/tambola?screen=game" onClick={handleGetStarted}>
                <button className="group transform rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-12 py-4 text-lg font-medium text-white shadow-2xl transition-all duration-300 hover:scale-105 hover:from-purple-700 hover:to-pink-700 hover:shadow-purple-500/25">
                  <span className="flex items-center gap-3">
                    <span>Start Playing Now</span>
                    <svg className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5-5 5M6 12h12" />
                    </svg>
                  </span>
                </button>
              </Link>
            </div>
          </div>

          {/* Interactive Game Information */}
          <div className="mb-32">
            <div className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-light text-gray-900 dark:text-white">About Tambola</h2>
              <p className="text-lg text-gray-600 dark:text-gray-400">Discover the rich heritage and exciting gameplay of India's beloved Housie game</p>
            </div>

            {/* Game Origins & History */}
            <div className="mx-auto mb-16 max-w-6xl">
              <div className="rounded-3xl border border-white/20 bg-white/70 p-12 shadow-xl backdrop-blur-sm dark:border-gray-700/20 dark:bg-gray-800/70">
                <div className="mb-8 text-center">
                  <div className="mb-4 text-6xl">🏛️</div>
                  <h3 className="mb-4 text-2xl font-semibold text-gray-900 dark:text-white">A Timeless Tradition</h3>
                </div>
                <div className="grid grid-cols-1 gap-8 text-center md:grid-cols-2">
                  <div>
                    <h4 className="mb-3 text-lg font-medium text-gray-900 dark:text-white">Origins</h4>
                    <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                      Tambola, also known as Housie, originated from the Italian game 'Tombola' and became deeply rooted in Indian culture.
                      It's a beloved family game that brings communities together during festivals and celebrations.
                    </p>
                  </div>
                  <div>
                    <h4 className="mb-3 text-lg font-medium text-gray-900 dark:text-white">Cultural Significance</h4>
                    <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                      In Telangana and across India, Tambola represents more than just entertainment—it's a social bonding experience
                      that connects generations through shared excitement, laughter, and the thrill of chance.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Game Rules */}
            <div className="mx-auto mb-16 grid max-w-7xl grid-cols-1 gap-8 lg:grid-cols-2">
              {/* Ticket Structure */}
              <div className="rounded-3xl border border-white/20 bg-white/70 p-8 shadow-xl backdrop-blur-sm dark:border-gray-700/20 dark:bg-gray-800/70">
                <div className="mb-6 text-center">
                  <div className="mb-3 text-4xl">🎫</div>
                  <h3 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">Ticket Structure</h3>
                </div>
                <div className="space-y-4">
                  <div className="rounded-xl bg-gradient-to-r from-purple-50 to-pink-50 p-4 dark:from-purple-900/20 dark:to-pink-900/20">
                    <h4 className="mb-2 font-medium text-gray-900 dark:text-white">Grid Layout: 9×3</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Each ticket contains 9 columns and 3 rows with 15 numbers total</p>
                  </div>
                  <div className="rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 p-4 dark:from-blue-900/20 dark:to-indigo-900/20">
                    <h4 className="mb-2 font-medium text-gray-900 dark:text-white">Column Rules</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Numbers 1-10 in col 1, 11-20 in col 2, and so on up to 81-90 in col 9</p>
                  </div>
                  <div className="rounded-xl bg-gradient-to-r from-green-50 to-teal-50 p-4 dark:from-green-900/20 dark:to-teal-900/20">
                    <h4 className="mb-2 font-medium text-gray-900 dark:text-white">Row Distribution</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Each row has exactly 5 numbers and 4 blank spaces</p>
                  </div>
                </div>
              </div>

              {/* Winning Patterns */}
              <div className="rounded-3xl border border-white/20 bg-white/70 p-8 shadow-xl backdrop-blur-sm dark:border-gray-700/20 dark:bg-gray-800/70">
                <div className="mb-6 text-center">
                  <div className="mb-3 text-4xl">🏆</div>
                  <h3 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">Winning Patterns</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-lg bg-gradient-to-r from-yellow-50 to-orange-50 p-3 dark:from-yellow-900/20 dark:to-orange-900/20">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-400 text-xs font-bold text-white">1</div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white">Early Five</h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400">First 5 numbers marked</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 p-3 dark:from-purple-900/20 dark:to-pink-900/20">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-500 text-xs font-bold text-white">2</div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white">Lines</h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Top, Middle, or Bottom row complete</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg bg-gradient-to-r from-green-50 to-teal-50 p-3 dark:from-green-900/20 dark:to-teal-900/20">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500 text-xs font-bold text-white">3</div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white">Full House</h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400">All 15 numbers marked</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Features Showcase */}
            <div className="mx-auto max-w-6xl">
              <div className="mb-12 text-center">
                <h3 className="mb-4 text-2xl font-light text-gray-900 dark:text-white">Smart Features</h3>
                <p className="text-gray-600 dark:text-gray-400">Experience Tambola enhanced with artificial intelligence</p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <div className="rounded-2xl border border-white/20 bg-white/70 p-6 text-center shadow-lg backdrop-blur-sm dark:border-gray-700/20 dark:bg-gray-800/70">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30">
                    <span className="text-2xl">🧠</span>
                  </div>
                  <h4 className="mb-2 font-semibold text-gray-900 dark:text-white">AI Ticket Generation</h4>
                  <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                    Smart algorithms create mathematically perfect tickets with cultural lucky numbers and optimal win probability distribution.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/20 bg-white/70 p-6 text-center shadow-lg backdrop-blur-sm dark:border-gray-700/20 dark:bg-gray-800/70">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30">
                    <span className="text-2xl">🗣️</span>
                  </div>
                  <h4 className="mb-2 font-semibold text-gray-900 dark:text-white">Voice Announcements</h4>
                  <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                    Enjoy clear, natural voice announcements with cultural phrases and contextual commentary for an immersive experience.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/20 bg-white/70 p-6 text-center shadow-lg backdrop-blur-sm dark:border-gray-700/20 dark:bg-gray-800/70">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-green-100 to-teal-100 dark:from-green-900/30 dark:to-teal-900/30">
                    <span className="text-2xl">🧘</span>
                  </div>
                  <h4 className="mb-2 font-semibold text-gray-900 dark:text-white">Adaptive Serenity</h4>
                  <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                    Revolutionary mode that uses device sensors to adapt the interface for optimal calm and focus during gameplay.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* How to Play Guide */}
          <div className="mb-32">
            <div className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-light text-gray-900 dark:text-white">How to Play</h2>
              <p className="text-lg text-gray-600 dark:text-gray-400">Master Tambola in three simple steps</p>
            </div>

            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 md:grid-cols-3">
              <div className="group text-center">
                <div className="relative mb-8">
                  <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-3xl font-bold text-white shadow-2xl transition-transform duration-300 group-hover:scale-110">1</div>
                  <div className="absolute -top-2 -right-2 h-6 w-6 animate-ping rounded-full bg-yellow-400"></div>
                </div>
                <h3 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">Generate Your Ticket</h3>
                <p className="leading-relaxed text-gray-600 dark:text-gray-400">Use our AI-powered generator to create unique 9×3 Tambola tickets with lucky numbers and cultural significance. Each ticket is mathematically valid and optimized for winning.</p>
              </div>

              <div className="group text-center">
                <div className="relative mb-8">
                  <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-teal-600 text-3xl font-bold text-white shadow-2xl transition-transform duration-300 group-hover:scale-110">2</div>
                  <div className="animation-delay-1000 absolute -top-2 -right-2 h-6 w-6 animate-ping rounded-full bg-yellow-400"></div>
                </div>
                <h3 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">Listen & Mark</h3>
                <p className="leading-relaxed text-gray-600 dark:text-gray-400">Enjoy clear voice announcements with cultural phrases and AI commentary. Numbers are called naturally with contextual information. Mark matching numbers on your ticket.</p>
              </div>

              <div className="group text-center">
                <div className="relative mb-8">
                  <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-600 text-3xl font-bold text-white shadow-2xl transition-transform duration-300 group-hover:scale-110">3</div>
                  <div className="animation-delay-2000 absolute -top-2 -right-2 h-6 w-6 animate-ping rounded-full bg-yellow-400"></div>
                </div>
                <h3 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">Claim & Win</h3>
                <p className="leading-relaxed text-gray-600 dark:text-gray-400">Complete patterns like Early Five, Top Line, Middle Line, Bottom Line, or Full House. The game tracks your progress and celebrates your wins with beautiful animations.</p>
              </div>
            </div>
          </div>

          {/* Features Showcase */}
          <div className="mb-32">
            <div className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-light text-gray-900 dark:text-white">Why Choose Our Tambola</h2>
              <p className="text-lg text-gray-600 dark:text-gray-400">Experience the perfect blend of tradition and innovation</p>
            </div>

            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
              <div className="group text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-purple-100 to-pink-100 transition-transform duration-300 group-hover:scale-110 dark:from-purple-900/30 dark:to-pink-900/30">
                  <span className="text-3xl">🤖</span>
                </div>
                <h4 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">AI-Powered</h4>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">Smart ticket generation with cultural intelligence and lucky number integration</p>
              </div>

              <div className="group text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-100 to-indigo-100 transition-transform duration-300 group-hover:scale-110 dark:from-blue-900/30 dark:to-indigo-900/30">
                  <span className="text-3xl">🎵</span>
                </div>
                <h4 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Voice Integration</h4>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">Natural voice announcements with cultural phrases and interactive commentary</p>
              </div>

              <div className="group text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-green-100 to-teal-100 transition-transform duration-300 group-hover:scale-110 dark:from-green-900/30 dark:to-teal-900/30">
                  <span className="text-3xl">🧘</span>
                </div>
                <h4 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Adaptive Serenity</h4>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">AI adapts the interface using device sensors for optimal calm gaming</p>
              </div>

              <div className="group text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-yellow-100 to-orange-100 transition-transform duration-300 group-hover:scale-110 dark:from-yellow-900/30 dark:to-orange-900/30">
                  <span className="text-3xl">✨</span>
                </div>
                <h4 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Minimalistic</h4>
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">Clean, elegant design focused on what truly matters for great gameplay</p>
              </div>
            </div>
          </div>

          {/* Cultural Heritage Section */}
          <div className="mb-20 text-center">
            <div className="mx-auto max-w-4xl rounded-3xl border border-white/20 bg-white/60 p-12 shadow-2xl backdrop-blur-sm dark:border-gray-700/20 dark:bg-gray-800/60">
              <div className="mb-6 text-4xl">🏛️</div>
              <h3 className="mb-6 text-2xl font-light text-gray-900 dark:text-white">Honoring Telangana Traditions</h3>
              <p className="mb-8 text-lg leading-relaxed text-gray-600 dark:text-gray-400">
                Our Tambola experience is thoughtfully crafted to honor the rich cultural heritage of Telangana.
                From traditional number calling patterns to culturally significant lucky numbers, every detail
                reflects the authentic spirit of Indian gaming traditions.
              </p>
              <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-purple-500"></span>
                  Traditional Patterns
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-indigo-500"></span>
                  Cultural Numbers
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-pink-500"></span>
                  Regional Phrases
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-green-500"></span>
                  Modern Innovation
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center">
            <div className="mx-auto max-w-2xl">
              <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                Crafted with ❤️ for Telangana traditions • Built with modern web standards • Privacy-focused design
              </p>
              <div className="mt-6 flex justify-center gap-8 text-xs text-gray-400 dark:text-gray-500">
                <span>Responsive Design</span>
                <span>•</span>
                <span>Accessibility Focused</span>
                <span>•</span>
                <span>No Data Collection</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentStepData = onboardingSteps[currentStep];

  return (
    <div className="fixed inset-0 flex h-full w-full items-center justify-center overflow-auto bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="mx-auto w-full max-w-2xl space-y-8 px-4 text-center">
        {/* Skip Button */}
        <div className="absolute top-6 right-6">
          <button
            onClick={handleSkip}
            className="px-4 py-2 text-sm text-gray-500 transition-colors duration-200 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            Skip intro
          </button>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8 flex justify-center space-x-2">
          {onboardingSteps.map((_, index) => (
            <div
              key={index}
              className={`h-2 w-8 rounded-full transition-all duration-300 ${
                index === currentStep
                  ? 'bg-purple-600'
                  : index < currentStep
                    ? 'bg-purple-300'
                    : 'bg-gray-200 dark:bg-gray-700'
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          <div className={`mx-auto h-24 w-24 rounded-full bg-gradient-to-br ${currentStepData.gradient} flex transform items-center justify-center shadow-2xl transition-all duration-500 hover:scale-110`}>
            <span className="text-4xl">{currentStepData.icon}</span>
          </div>

          <div className="space-y-4">
            <h1 className="font-['Playfair_Display'] text-4xl leading-tight font-light text-gray-900 md:text-5xl dark:text-white">
              {currentStepData.title}
            </h1>
            <h2 className="bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-xl font-medium text-transparent">
              {currentStepData.subtitle}
            </h2>
            <p className="mx-auto max-w-xl text-lg leading-relaxed text-gray-600 dark:text-gray-300">
              {currentStepData.description}
            </p>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="text-sm text-gray-400 dark:text-gray-500">
          {currentStep + 1}
          {' '}
          of
          {onboardingSteps.length}
        </div>
      </div>
    </div>
  );
};
