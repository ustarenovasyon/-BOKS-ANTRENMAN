import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Dumbbell, Settings } from 'lucide-react';
import BottomNavigation from './BottomNavigation';

/** RingPulse ortak uygulama kabuğu. Yalnızca sunum katmanıdır. */
export default function AppShell() {
  return (
    <div className="min-h-screen bg-background text-foreground ringpulse-app">
      <div className="ringpulse-topbar">
        <Link to="/" className="ringpulse-brand" aria-label="RingPulse ana sayfa">
          <span className="ringpulse-brand-mark"><Dumbbell aria-hidden="true" /></span>
          <span className="ringpulse-brand-copy">
            <span className="ringpulse-brand-name">RING<span>PULSE</span></span>
            <span className="ringpulse-brand-tagline">DAHA GÜÇLÜ · DAHA TEKNİK · DAHA DİSİPLİNLİ</span>
          </span>
        </Link>
        <Link to="/settings" className="ringpulse-settings-link" aria-label="Ayarlar">
          <Settings aria-hidden="true" />
        </Link>
      </div>
      <main className="mx-auto max-w-md px-4 pb-24 pt-3"><Outlet /></main>
      <BottomNavigation />
    </div>
  );
}
