'use client';

import Link from 'next/link';
import { Home, Flame, Clock, ThumbsUp, History, PlaySquare, X } from 'lucide-react';
import { usePathname } from 'next/navigation';

const Sidebar = ({ isOpen, closeSidebar }) => {
  const pathname = usePathname();

  const links = [
    { name: 'Home', icon: Home, path: '/' },
    { name: 'Trending', icon: Flame, path: '/trending' },
    { name: 'Subscriptions', icon: PlaySquare, path: '/subscriptions' },
    { name: 'History', icon: History, path: '/history' },
    { name: 'Liked Videos', icon: ThumbsUp, path: '/liked' },
  ];

  return (
    <>
        {/* Overlay for mobile */}
        {isOpen && (
            <div 
                className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                onClick={closeSidebar}
            />
        )}

        <aside className={`
            fixed lg:static top-0 left-0 h-full w-64 bg-dark border-r border-gray-800 
            transform transition-transform duration-300 z-50 overflow-y-auto
            ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
            <div className="flex justify-end p-4 lg:hidden">
                <X className="cursor-pointer hover:text-primary" onClick={closeSidebar} />
            </div>

            <div className="p-2 space-y-1">
                {links.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.path;
                
                return (
                    <Link 
                    key={link.name} 
                    href={link.path}
                    onClick={closeSidebar}
                    className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-colors ${
                        isActive 
                        ? 'bg-gray-800 text-white font-medium' 
                        : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                    }`}
                    >
                    <Icon size={22} />
                    <span>{link.name}</span>
                    </Link>
                );
                })}
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-800 px-6">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">
                Categories
                </h3>
                <div className="space-y-3">
                {['Amateur', 'Professional', 'POV', 'Virtual Reality', '4K Ultra HD'].map((cat) => (
                    <Link 
                    key={cat} 
                    href={`/category/${cat.toLowerCase().replace(/ /g, '-')}`}
                    onClick={closeSidebar}
                    className="block text-sm text-gray-400 hover:text-white"
                    >
                    {cat}
                    </Link>
                ))}
                </div>
            </div>
            
            <div className="mt-auto p-4 text-xs text-gray-600">
                &copy; 2025 LastHours <br />
                18+ Content Only
            </div>
        </aside>
    </>
  );
};

export default Sidebar;
