import { Link, NavLink } from 'react-router-dom';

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

export function Header() {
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

                    <span className="site-header__separator" aria-hidden="true" />

                    <Link to="/login" className="site-header__login-link">
                        Entrar
                    </Link>

                    <Link to="/register" className="site-header__register-link">
                        Cadastrar
                    </Link>
                </div>
            </div>
        </header>
    );
}
