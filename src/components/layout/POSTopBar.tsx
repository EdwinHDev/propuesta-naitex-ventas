'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { getCurrentRate } from '@/data/exchange-rates';
import { getInitials, formatNumber } from '@/lib/utils';
import { Tractor, ShoppingCart, ClipboardList, RefreshCcw, LogOut, Sun, Moon } from 'lucide-react';

const navLinks = [
  { href: '/', label: 'Nueva Venta', icon: ShoppingCart },
  { href: '/ventas', label: 'Mis Ventas', icon: ClipboardList },
  { href: '/devoluciones', label: 'Devoluciones', icon: RefreshCcw },
];

export function POSTopBar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const rate = getCurrentRate();

  return (
    <header className="flex items-center gap-4 px-4 h-14 shrink-0 z-30 bg-card border-b border-border/40 shadow-sm relative">
      {/* Logo */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="size-8 rounded-lg flex items-center justify-center" style={{ background: 'hsl(var(--primary) / 0.15)', border: '1px solid hsl(var(--primary) / 0.25)' }}>
          <Tractor className="size-4" style={{ color: 'hsl(var(--primary))' }} />
        </div>
        <div className="hidden sm:block">
          <span className="text-sm font-bold" style={{ color: 'hsl(var(--foreground))' }}>Naitex</span>
          <span className="text-sm font-bold ml-1" style={{ color: 'hsl(var(--primary))' }}>Venta</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex items-center gap-1 flex-1 justify-center">
        {navLinks.map(link => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link key={link.href} href={link.href}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
              style={{
                background: isActive ? 'hsl(var(--primary) / 0.15)' : 'transparent',
                color: isActive ? 'hsl(var(--primary-nav))' : 'hsl(var(--muted-foreground))',
                border: isActive ? '1px solid hsl(var(--primary) / 0.25)' : '1px solid transparent',
              }}
            >
              <Icon className="size-3.5" />
              <span className="hidden md:inline">{link.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Right: BCV + user */}
      <div className="flex items-center gap-3 shrink-0">
        {/* BCV rate chip */}
        <div className="hidden sm:flex items-center gap-1.5 rounded-lg px-2.5 py-1.5" style={{
          background: 'hsl(var(--primary) / 0.08)',
          border: '1px solid hsl(var(--primary) / 0.2)',
        }}>
          <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'hsl(var(--muted-foreground))' }}>BCV</span>
          <span className="text-xs font-bold" style={{ color: 'hsl(var(--primary-nav))' }}>
            Bs. {formatNumber(rate.rateVesPerUsd, 2)}
          </span>
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-lg transition-colors cursor-pointer hover:bg-neutral-800/10 dark:hover:bg-neutral-200/10"
          style={{ color: 'hsl(var(--muted-foreground))' }}
          title={theme === 'dark' ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
        >
          {theme === 'dark' ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
        </button>

        {/* User */}
        {user && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              <div className="size-7 rounded-full flex items-center justify-center text-[11px] font-bold" style={{
                background: 'hsl(var(--primary) / 0.2)',
                color: 'hsl(var(--primary-nav))',
                border: '1px solid hsl(var(--primary) / 0.3)',
              }}>
                {getInitials(`${user.firstName} ${user.lastName}`)}
              </div>
              <div className="hidden lg:block">
                <p className="text-xs font-semibold leading-none" style={{ color: 'hsl(var(--foreground))' }}>
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-[10px] leading-none mt-0.5" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  {user.branchName}
                </p>
              </div>
            </div>
            <button
              onClick={logout}
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: 'hsl(var(--muted-foreground))' }}
              title="Cerrar Sesión"
            >
              <LogOut className="size-3.5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
