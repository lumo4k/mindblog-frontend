import {
    useCallback,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';

import {
    getCurrentUser,
    login as loginRequest,
    logout as logoutRequest,
    register as registerRequest,
    type AuthUser,
    type LoginInput,
    type RegisterInput,
} from '../services/auth.service';

import {
    AuthContext,
    type AuthContextValue,
} from './auth-context';

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({
    children,
}: AuthProviderProps) {
    const [user, setUser] =
        useState<AuthUser | null>(null);

    const [isInitializing, setIsInitializing] =
        useState(true);

    useEffect(() => {
        let isCancelled = false;

        async function loadCurrentUser() {
            try {
                const currentUser =
                    await getCurrentUser();

                if (!isCancelled) {
                    setUser(currentUser);
                }
            } catch {
                if (!isCancelled) {
                    setUser(null);
                }
            } finally {
                if (!isCancelled) {
                    setIsInitializing(false);
                }
            }
        }

        void loadCurrentUser();

        return () => {
            isCancelled = true;
        };
    }, []);

    const signIn = useCallback(
        async (
            input: LoginInput,
        ): Promise<AuthUser> => {
            const response =
                await loginRequest(input);

            setUser(response.user);

            return response.user;
        },
        [],
    );

    const signUp = useCallback(
        async (
            input: RegisterInput,
        ): Promise<AuthUser> => {
            const response =
                await registerRequest(input);

            return response.user;
        },
        [],
    );

    const signOut = useCallback(async (): Promise<void> => {
        try {
            await logoutRequest();
        } finally {
            setUser(null);
        }
    }, []);

    const refreshUser =
        useCallback(async (): Promise<void> => {
            try {
                const currentUser =
                    await getCurrentUser();

                setUser(currentUser);
            } catch {
                setUser(null);
            }
        }, []);

    const contextValue =
        useMemo<AuthContextValue>(
            () => ({
                user,
                isAuthenticated: user !== null,
                isInitializing,
                signIn,
                signUp,
                signOut,
                refreshUser,
            }),
            [
                user,
                isInitializing,
                signIn,
                signUp,
                signOut,
                refreshUser,
            ],
        );

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}