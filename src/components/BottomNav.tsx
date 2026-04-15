import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './BottomNav.css';

interface NavItem {
  path: string;
  label: string;
  icon: string; // emoji
  exact?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Home', icon: '🏠', exact: true },
  { path: '/phrases', label: 'Phrases', icon: '📚' },
  { path: '/contexts', label: 'Practice', icon: '🎯' },
  { path: '/progress', label: 'Progress', icon: '📊' },
  { path: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function BottomNav() {
  const { pathname } = useLocation();

  const isActive = (item: NavItem): boolean => {
    if (item.exact) return pathname === item.path;
    return pathname.startsWith(item.path);
  };

  return (
    <nav className="bottom-nav" role="navigation" aria-label="Main navigation">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.path}
          to={item.path}
          className={`nav-item ${isActive(item) ? 'nav-item--active' : ''}`}
          aria-current={isActive(item) ? 'page' : undefined}
          aria-label={item.label}
        >
          <span className="nav-icon" aria-hidden="true">{item.icon}</span>
          <span className="nav-label">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
