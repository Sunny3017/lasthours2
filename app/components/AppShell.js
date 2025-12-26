'use client';

import { usePathname } from 'next/navigation';
import { useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function AppShell({ children }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="flex flex-col h-screen">
      {!isAdmin && <Navbar onMenuClick={toggleSidebar} />}
      <div className="flex flex-1 overflow-hidden relative">
        {!isAdmin && <Sidebar isOpen={isSidebarOpen} closeSidebar={() => setIsSidebarOpen(false)} />}
        <main className={`flex-1 overflow-y-auto ${isAdmin ? 'bg-gray-900' : 'bg-darker p-4'}`}>
          {children}
        </main>
      </div>
    </div>
  );
}
