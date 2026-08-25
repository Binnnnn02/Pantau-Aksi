import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Disclaimer from './components/Disclaimer';
import PublicMap from './pages/PublicMap';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import { supabase } from './lib/supabase';

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_, session) => {
      setIsAdmin(!!session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function checkAuth() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    setIsAdmin(!!session);
  }

  return (
    <Router>
      <div className="min-h-screen h-screen flex flex-col bg-slate-50 font-sans overflow-hidden">
        <Navbar isAdmin={isAdmin} />

        <main className="flex-1 min-h-0 flex flex-col">
          <Routes>
            <Route path="/" element={<PublicMap />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>

        <Disclaimer />
      </div>
    </Router>
  );
}