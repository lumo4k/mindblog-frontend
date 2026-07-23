import { createContext } from 'react';

import type {
    AuthUser,
    LoginInput,
    RegisterInput,
} from '../services/auth.service';

export interface AuthContextValue {
    user: AuthUser | null;
    isAuthenticated: boolean;
    isInitializing: boolean;
    signIn: (input: LoginInput) => Promise<AuthUser>;
    signUp: (input: RegisterInput) => Promise<AuthUser>;
    signOut: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

export const AuthContext =
    createContext<AuthContextValue | null>(null);