'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Tractor, Eye, EyeOff, ShoppingCart, Lock } from 'lucide-react';

export default function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/');
    }
  }, [isAuthenticated, isLoading, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login({ email, password });
    setLoading(false);
    if (result.success) {
      router.replace('/');
    } else {
      setError(result.error || 'Error al iniciar sesión.');
    }
  }

  const demoUsers = [
    { name: 'Luisa Guerrero', email: 'luisa.guerrero@naitex.com.ve', password: 'ventas123', dept: 'Ventas ✓', access: true },
    { name: 'Ana Martínez', email: 'ana.martinez@naitex.com.ve', password: 'ventas456', dept: 'Ventas ✓', access: true },
    { name: 'Carlos Méndez', email: 'admin@naitex.com.ve', password: 'admin123', dept: 'Gerencia ✗', access: false },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'hsl(220 15% 6%)' }}>
      {/* Background glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(ellipse, hsl(158 64% 52%), transparent)' }} />
      </div>

      <div className="w-full max-w-md px-4 relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center size-16 rounded-2xl mb-4"
            style={{ background: 'hsl(158 64% 52% / 0.15)', border: '1px solid hsl(158 64% 52% / 0.3)' }}>
            <Tractor className="size-8" style={{ color: 'hsl(158 64% 52%)' }} />
          </div>
          <h1 className="text-2xl font-bold" style={{ color: 'hsl(210 20% 95%)' }}>Naitex Venta</h1>
          <p className="text-sm mt-1" style={{ color: 'hsl(220 10% 55%)' }}>Sistema de Punto de Venta</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-8" style={{
          background: 'hsl(220 15% 11% / 0.9)',
          border: '1px solid hsl(220 15% 18%)',
          backdropFilter: 'blur(12px)',
        }}>
          <div className="flex items-center gap-2 mb-6">
            <Lock className="size-4" style={{ color: 'hsl(158 64% 52%)' }} />
            <span className="text-sm font-medium" style={{ color: 'hsl(210 20% 85%)' }}>
              Acceso exclusivo — Departamento de Ventas
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: 'hsl(220 10% 55%)' }}>
                Correo Electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="usuario@naitex.com.ve"
                required
                className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all"
                style={{
                  background: 'hsl(220 15% 14%)',
                  border: '1px solid hsl(220 15% 22%)',
                  color: 'hsl(210 20% 95%)',
                }}
                onFocus={e => e.target.style.borderColor = 'hsl(158 64% 52%)'}
                onBlur={e => e.target.style.borderColor = 'hsl(220 15% 22%)'}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{ color: 'hsl(220 10% 55%)' }}>
                Contraseña
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full rounded-xl px-4 py-3 pr-12 text-sm outline-none transition-all"
                  style={{
                    background: 'hsl(220 15% 14%)',
                    border: '1px solid hsl(220 15% 22%)',
                    color: 'hsl(210 20% 95%)',
                  }}
                  onFocus={e => e.target.style.borderColor = 'hsl(158 64% 52%)'}
                  onBlur={e => e.target.style.borderColor = 'hsl(220 15% 22%)'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded"
                  style={{ color: 'hsl(220 10% 55%)' }}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl p-3 text-sm flex gap-2 items-start" style={{
                background: 'hsl(0 72% 51% / 0.1)',
                border: '1px solid hsl(0 72% 51% / 0.3)',
                color: 'hsl(0 72% 75%)',
              }}>
                <span className="shrink-0 mt-0.5">⚠</span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl py-3.5 text-sm font-bold transition-all mt-2 flex items-center justify-center gap-2"
              style={{
                background: loading ? 'hsl(158 64% 30%)' : 'hsl(158 64% 52%)',
                color: 'hsl(160 100% 8%)',
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? (
                <>
                  <span className="size-4 border-2 rounded-full animate-spin" style={{ borderColor: 'hsl(160 100% 8% / 0.3)', borderTopColor: 'hsl(160 100% 8%)' }} />
                  Verificando...
                </>
              ) : (
                <>
                  <ShoppingCart className="size-4" />
                  Iniciar Sesión
                </>
              )}
            </button>
          </form>
        </div>

        {/* Demo credentials */}
        <div className="mt-6 rounded-xl p-4" style={{
          background: 'hsl(220 15% 9% / 0.8)',
          border: '1px solid hsl(220 15% 16%)',
        }}>
          <p className="text-xs font-semibold mb-3 uppercase tracking-wider" style={{ color: 'hsl(220 10% 45%)' }}>
            Usuarios de prueba
          </p>
          <div className="space-y-2">
            {demoUsers.map(u => (
              <button
                key={u.email}
                onClick={() => { setEmail(u.email); setPassword(u.password); setError(''); }}
                className="w-full text-left rounded-lg px-3 py-2 transition-all flex items-center justify-between group"
                style={{ background: 'hsl(220 15% 13%)' }}
              >
                <div>
                  <span className="text-xs font-medium" style={{ color: 'hsl(210 20% 80%)' }}>{u.name}</span>
                  <br />
                  <span className="text-[11px]" style={{ color: 'hsl(220 10% 50%)' }}>{u.email}</span>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{
                  background: u.access ? 'hsl(158 64% 52% / 0.15)' : 'hsl(0 72% 51% / 0.15)',
                  color: u.access ? 'hsl(158 64% 70%)' : 'hsl(0 72% 70%)',
                }}>
                  {u.dept}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
