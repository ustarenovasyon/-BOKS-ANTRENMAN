import React from 'react';
import { Outlet } from 'react-router-dom';
import BottomNavigation from './BottomNavigation';

export default function AppShell() {
  return <div className="ring-app-shell min-h-screen bg-background text-foreground">
    <main className="mx-auto max-w-md px-4 pb-24 pt-6"><Outlet/></main>
    <BottomNavigation/>
  </div>;
}
