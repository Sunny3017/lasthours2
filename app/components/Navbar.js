'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from './AuthProvider';
import { Video, Upload, User, LogOut, Menu, Search } from 'lucide-react';
import axios from 'axios';

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const router = useRouter();

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/search?q=${search}`);
      setShowSuggestions(false);
    }
  };

  useEffect(() => {
    const handler = setTimeout(async () => {
      const q = search.trim();
      if (!q) {
        setSuggestions([]);
        return;
      }
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/videos/suggestions?q=${encodeURIComponent(q)}`);
        setSuggestions(res.data.data || []);
        setShowSuggestions(true);
      } catch (err) {
        setSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  return (
    <nav className="bg-dark border-b border-gray-800 px-4 py-3 flex justify-between items-center sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <Menu className="text-white cursor-pointer hover:text-primary" onClick={onMenuClick} />
        <Link href="/" className="text-2xl font-bold text-primary tracking-tighter">
          LastHours
        </Link>
      </div>

      <div className="flex-1 max-w-2xl mx-8 hidden md:flex relative">
        <form onSubmit={handleSearch} className="flex w-full bg-gray-900 rounded-full overflow-hidden border border-gray-700 focus-within:border-primary">
          <input 
            type="text" 
            placeholder="Search videos..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent px-4 py-2 text-white outline-none"
          />
          <button type="submit" className="bg-gray-800 px-6 flex items-center justify-center hover:bg-gray-700">
            <Search size={20} className="text-gray-400" />
          </button>
        </form>
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full mt-2 left-0 right-0 bg-dark border border-gray-800 rounded-md shadow-lg">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => {
                  setSearch(s);
                  router.push(`/search?q=${encodeURIComponent(s)}`);
                  setShowSuggestions(false);
                }}
                className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        {user ? (
          <>
            <Link href="/upload" className="flex items-center gap-2 text-white hover:text-primary transition-colors">
              <Upload size={20} />
              <span className="hidden sm:inline">Upload</span>
            </Link>
            
            <div className="relative group">
                <div className="flex items-center gap-2 cursor-pointer">
                    <img 
                        src={user.avatar || 'https://via.placeholder.com/40'} 
                        alt="Profile" 
                        className="w-8 h-8 rounded-full object-cover border border-gray-700"
                    />
                </div>
                {/* Dropdown */}
                <div className="absolute right-0 top-full mt-2 w-48 bg-dark border border-gray-800 rounded-md shadow-lg hidden group-hover:block">
                    <Link href={`/profile/${user.username}`} className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white">
                        My Profile
                    </Link>
                    <button onClick={logout} className="block w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-gray-800">
                        Logout
                    </button>
                </div>
            </div>
          </>
        ) : (
          <div className="flex gap-2">
            <Link href="/login" className="px-4 py-2 text-white hover:text-primary font-medium">
              Login
            </Link>
            <Link href="/signup" className="px-4 py-2 bg-primary text-white rounded-md hover:bg-red-700 font-medium">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
