import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ClipboardList, Dumbbell, History, Settings } from 'lucide-react';

const items = [
  { to: '/', label: 'Ana Sayfa', icon: Home },
  { to: '/programs', label: 'Programlarım', icon: ClipboardList },
  { to: '/workout', label: 'Antrenman', icon: Dumbbell },
  { to: '/history', label: 'Geçmiş', icon: History },
  { to: '/settings', label: 'Ayarlar', icon: Settings },
];

export default function BottomNavigation() {
  return <nav className="ring-bottom-nav" aria-label="Ana gezinme">
    <div>{items.map(({to,label,icon:Icon})=><NavLink key={to} to={to} end={to==='/'} className={({isActive})=>isActive?'is-active':''}>
      <Icon aria-hidden="true"/><span>{label}</span>
    </NavLink>)}</div>
  </nav>;
}
