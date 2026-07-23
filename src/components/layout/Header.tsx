import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { getUserProfileImageUrl } from '../../utils/profile-image';

import { useAuth } from '../../contexts/useAuth';

import './Header.css';

function navigationClass({ isActive }: { isActive: boolean }) {
    return ['site-header__navigation-link', isActive ? 'site-header__navigation-link--active' : '']
        .filter(Boolean)
        .join(' ');
}

function MoonIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M20.5 14.1A8.2 8.2 0 0 1 9.9 3.5 8.2 8.2 0 1 0 20.5 14.1Z" />
        </svg>
    );
}

function DashboardIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
        >
            <rect x="3" y="3" width="7" height="7" />
            <rect x="14" y="3" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" />
        </svg>
    );
}

function SettingsIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15A1.7 1.7 0 0 0 19.7 16.9L19.8 17A2 2 0 1 1 17 19.8L16.9 19.7A1.7 1.7 0 0 0 15 19.4A1.7 1.7 0 0 0 14 21V21.2A2 2 0 1 1 10 21.2V21A1.7 1.7 0 0 0 9 19.4A1.7 1.7 0 0 0 7.1 19.7L7 19.8A2 2 0 1 1 4.2 17L4.3 16.9A1.7 1.7 0 0 0 4.6 15A1.7 1.7 0 0 0 3 14H2.8A2 2 0 1 1 2.8 10H3A1.7 1.7 0 0 0 4.6 9A1.7 1.7 0 0 0 4.3 7.1L4.2 7A2 2 0 1 1 7 4.2L7.1 4.3A1.7 1.7 0 0 0 9 4.6A1.7 1.7 0 0 0 10 3V2.8A2 2 0 1 1 14 2.8V3A1.7 1.7 0 0 0 15 4.6A1.7 1.7 0 0 0 16.9 4.3L17 4.2A2 2 0 1 1 19.8 7L19.7 7.1A1.7 1.7 0 0 0 19.4 9A1.7 1.7 0 0 0 21 10H21.2A2 2 0 1 1 21.2 14H21A1.7 1.7 0 0 0 19.4 15Z" />
        </svg>
    );
}

function LogoutIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M10 17L15 12L10 7" />
            <path d="M15 12H3" />
            <path d="M14 3H19C20.1 3 21 3.9 21 5V19C21 20.1 20.1 21 19 21H14" />
        </svg>
    );
}

function getInitials(fullName: string) {
    return fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

interface UserAvatarProps {
    user: AuthUser;
}

function UserAvatar({ user }: UserAvatarProps) {
    const [hasImageError, setHasImageError] = useState(false);

    if (hasImageError) {
        return <span aria-hidden="true">{getInitials(user.fullName)}</span>;
    }

    return (
        <img
            src={getUserProfileImageUrl(user)}
            alt={`Foto de ${user.fullName}`}
            onError={() => {
                setHasImageError(true);
            }}
        />
    );
}

export function Header() {
    const navigate = useNavigate();
    const profileRef = useRef<HTMLDivElement>(null);

    const { user, isAuthenticated, isInitializing, signOut } = useAuth();

    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isSigningOut, setIsSigningOut] = useState(false);

    useEffect(() => {
        if (!isProfileOpen) {
            return;
        }

        function handlePointerDown(event: PointerEvent) {
            const target = event.target;

            if (
                target instanceof Node &&
                profileRef.current &&
                !profileRef.current.contains(target)
            ) {
                setIsProfileOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setIsProfileOpen(false);
            }
        }

        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isProfileOpen]);

    async function handleSignOut() {
        if (isSigningOut) {
            return;
        }

        setIsSigningOut(true);

        try {
            await signOut();
        } catch {
            // O AuthProvider remove o usuário mesmo se a requisição falhar.
        } finally {
            setIsProfileOpen(false);
            setIsSigningOut(false);

            navigate('/', {
                replace: true,
            });
        }
    }

    return (
        <header className="site-header">
            <div className="site-header__container">
                <Link to="/" className="site-header__brand" aria-label="Ir para a página inicial">
                    {'<M/>'}
                </Link>

                <div className="site-header__right">
                    <nav className="site-header__navigation" aria-label="Navegação principal">
                        <NavLink to="/" end className={navigationClass}>
                            Home
                        </NavLink>

                        <NavLink to="/articles" className={navigationClass}>
                            Artigos
                        </NavLink>
                    </nav>

                    <span className="site-header__separator" aria-hidden="true" />

                    <button
                        type="button"
                        className="site-header__theme-button"
                        aria-label="Alternar tema"
                    >
                        <MoonIcon />
                    </button>

                    {!isInitializing && (
                        <>
                            <span className="site-header__separator" aria-hidden="true" />

                            {isAuthenticated && user ? (
                                <div ref={profileRef} className="site-header__profile">
                                    <button
                                        type="button"
                                        className="site-header__profile-trigger"
                                        aria-label="Abrir menu do usuário"
                                        aria-haspopup="menu"
                                        aria-expanded={isProfileOpen}
                                        onClick={() => {
                                            setIsProfileOpen((currentValue) => !currentValue);
                                        }}
                                    >
                                        <UserAvatar
                                            key={`header-${user.id}-${user.updatedAt}`}
                                            user={user}
                                        />
                                    </button>

                                    {isProfileOpen && (
                                        <div className="site-header__profile-menu" role="menu">
                                            <div className="site-header__profile-summary">
                                                <div className="site-header__profile-avatar">
                                                    {user.profileImageUrl ? (
                                                        <img
                                                            src={user.profileImageUrl}
                                                            alt={`Foto de ${user.fullName}`}
                                                        />
                                                    ) : (
                                                        <span aria-hidden="true">
                                                            {getInitials(user.fullName)}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="site-header__profile-identity">
                                                    <strong>{user.fullName}</strong>

                                                    <span>{user.email}</span>
                                                </div>
                                            </div>

                                            <div className="site-header__profile-links">
                                                <NavLink
                                                    to="/dashboard"
                                                    role="menuitem"
                                                    onClick={() => {
                                                        setIsProfileOpen(false);
                                                    }}
                                                >
                                                    <DashboardIcon />
                                                    <span>Dashboard</span>
                                                </NavLink>

                                                <NavLink
                                                    to="/settings"
                                                    role="menuitem"
                                                    onClick={() => {
                                                        setIsProfileOpen(false);
                                                    }}
                                                >
                                                    <SettingsIcon />
                                                    <span>Configurações</span>
                                                </NavLink>
                                            </div>

                                            <button
                                                type="button"
                                                className="site-header__logout"
                                                role="menuitem"
                                                disabled={isSigningOut}
                                                onClick={() => {
                                                    void handleSignOut();
                                                }}
                                            >
                                                <LogoutIcon />

                                                <span>{isSigningOut ? 'Saindo...' : 'Sair'}</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <>
                                    <Link to="/login" className="site-header__login-link">
                                        Entrar
                                    </Link>

                                    <Link to="/register" className="site-header__register-link">
                                        Cadastrar
                                    </Link>
                                </>
                            )}
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
