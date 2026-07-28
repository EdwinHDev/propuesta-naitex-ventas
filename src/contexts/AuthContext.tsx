'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { SessionUser, LoginCredentials } from '@/types/auth';
import { getUserByEmail } from '@/data/users';
import { departments, roles, branches, SALES_DEPT_ID } from '@/data/reference';

interface AuthContextValue {
  user: SessionUser | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const SESSION_KEY = 'naitex_venta_session';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(SESSION_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as SessionUser;
        setUser(parsed);
      }
    } catch {
      localStorage.removeItem(SESSION_KEY);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (credentials: LoginCredentials): Promise<{ success: boolean; error?: string }> => {
    await new Promise(resolve => setTimeout(resolve, 700));

    const mockUser = getUserByEmail(credentials.email);

    if (!mockUser) {
      return { success: false, error: 'Correo electrónico no encontrado en el sistema.' };
    }

    if (mockUser.status !== 'active') {
      return { success: false, error: 'Tu cuenta está inactiva o suspendida. Contacta al administrador.' };
    }

    if (mockUser.password !== credentials.password) {
      return { success: false, error: 'Contraseña incorrecta. Por favor, intenta de nuevo.' };
    }

    // Department restriction — only Ventas (dept-2) allowed
    if (mockUser.departmentId !== SALES_DEPT_ID) {
      return {
        success: false,
        error: 'No tienes acceso a este sistema. Este portal es exclusivo del departamento de Ventas.',
      };
    }

    const roleName = roles[mockUser.roleId] || 'Vendedor';
    const deptName = departments[mockUser.departmentId] || 'Ventas';
    const branchName = branches[mockUser.branchId] || 'Sin sucursal';

    const sessionUser: SessionUser = {
      id: mockUser.id,
      firstName: mockUser.firstName,
      lastName: mockUser.lastName,
      email: mockUser.email,
      identity: mockUser.identity,
      roleId: mockUser.roleId,
      roleName,
      departmentId: mockUser.departmentId,
      departmentName: deptName,
      branchId: mockUser.branchId,
      branchName,
      status: mockUser.status,
    };

    setUser(sessionUser);
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
