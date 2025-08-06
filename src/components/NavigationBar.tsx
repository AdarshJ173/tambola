'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export function NavigationBar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 right-0 left-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'border-b border-white/5 bg-white/10 backdrop-blur-md dark:border-gray-800/5 dark:bg-gray-900/10'
          : 'bg-transparent'
      }`}
    >
      <div className="w-full px-6 py-6">
        <div className="flex items-center justify-between">
          {/* Logo Section - Minimalistic */}
          <Link href="/" className="group">
            <h1 className="text-xl font-light text-gray-800 transition-colors duration-300 group-hover:text-purple-600 dark:text-gray-200 dark:group-hover:text-purple-400">
              Tambola
            </h1>
          </Link>

          {/* Center Navigation - Clean Pills */}
          <div className="hidden items-center space-x-8 md:flex">
            <Link href="/tambola" className="text-sm text-gray-600 transition-colors duration-200 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">
              Home
            </Link>
            <Link href="/tambola?screen=generator" className="text-sm text-gray-600 transition-colors duration-200 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">
              Generator
            </Link>
            <Link href="/tambola?screen=game" className="text-sm text-gray-600 transition-colors duration-200 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">
              Game
            </Link>
            <Link href="/tambola?screen=settings" className="text-sm text-gray-600 transition-colors duration-200 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">
              Settings
            </Link>
          </div>

          {/* Right Section - Mobile Menu Only */}
          <div className="flex items-center">
            {/* Mobile Menu */}
            <button className="p-2 text-gray-600 transition-colors duration-200 hover:text-gray-900 md:hidden dark:text-gray-400 dark:hover:text-gray-100">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

// Navigation Link Component
function NavigationLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`group relative overflow-hidden rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
        active
          ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
          : 'text-gray-700 hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 hover:text-white dark:text-gray-300'
      }`}
    >
      <span className="relative z-10">{children}</span>
      {!active && (
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 opacity-0 transition-opacity duration-200 group-hover:opacity-100"></div>
      )}
    </Link>
  );
}
