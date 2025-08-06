import type { ReactNode } from 'react';

export default function TambolaLayout({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-0 h-full w-full overflow-auto">
      {children}
    </div>
  );
}
