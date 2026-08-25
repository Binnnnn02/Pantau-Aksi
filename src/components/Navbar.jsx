import React from 'react';
import { ShieldAlert, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar({ isAdmin }) {
  return (
    <header className="bg-primary text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-wide">
          <ShieldAlert className="w-6 h-6 text-blue-400" />
          <span>PantauAksi</span>
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <span className="hidden sm:inline bg-blue-900/60 px-3 py-1 rounded border border-blue-700 text-xs text-blue-200">
            Monitoring Mobilitas Jakarta
          </span>
          <Link 
            to={isAdmin ? "/admin" : "/admin/login"} 
            className="flex items-center gap-1 bg-white/10 hover:bg-white/20 transition px-3 py-1.5 rounded text-xs font-semibold"
          >
            <Lock className="w-3.5 h-3.5" />
            {isAdmin ? "Dashboard Admin" : "Login Admin"}
          </Link>
        </div>
      </div>
    </header>
  );
}
