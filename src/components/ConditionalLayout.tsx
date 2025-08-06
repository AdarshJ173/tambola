'use client';

import { usePathname } from 'next/navigation';
import { NavigationBar } from '@/components/NavigationBar';

export function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Show navigation only on the home page (root path)
  const isHomePage = pathname === '/' || pathname === '/en' || pathname === '/fr';

  return (
    <>
      {/* Only show NavigationBar on home page */}
      {isHomePage && <NavigationBar />}

      {/* Main Content - Full Screen */}
      <main className="min-h-screen w-full">
        {children}
      </main>
    </>
  );
}
