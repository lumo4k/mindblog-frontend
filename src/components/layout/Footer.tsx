import { Link } from 'react-router-dom';

import './Footer.css';

function LinkedinIcon() {
    return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="M5.2 7.1H1.8V22H5.2V7.1ZM3.5 2C2.4 2 1.5 2.9 1.5 4C1.5 5.1 2.4 6 3.5 6C4.6 6 5.5 5.1 5.5 4C5.5 2.9 4.6 2 3.5 2ZM22.5 13.5C22.5 9 20.1 6.9 16.9 6.9C14.3 6.9 13.2 8.3 12.5 9.3V7.1H9.1V22H12.5V14.6C12.5 12.7 12.9 10.8 15.3 10.8C17.7 10.8 17.7 13 17.7 14.7V22H21.1L22.5 13.5Z" />
        </svg>
    );
}

function GithubIcon() {
    return (
        <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
            <path d="M12 2C6.48 2 2 6.58 2 12.23C2 16.75 4.87 20.58 8.84 21.93C9.34 22.02 9.52 21.71 9.52 21.44V19.53C6.73 20.15 6.14 18.32 6.14 18.32C5.68 17.12 5 16.8 5 16.8C4.08 16.15 5.07 16.16 5.07 16.16C6.1 16.23 6.64 17.24 6.64 17.24C7.55 18.84 9.03 18.38 9.61 18.11C9.7 17.43 9.96 16.97 10.26 16.71C8.03 16.45 5.68 15.56 5.68 11.65C5.68 10.53 6.07 9.62 6.71 8.91C6.61 8.65 6.26 7.6 6.81 6.2C6.81 6.2 7.65 5.93 9.56 7.24C10.36 7.01 11.21 6.89 12.06 6.89C12.91 6.89 13.76 7.01 14.56 7.24C16.47 5.93 17.31 6.2 17.31 6.2C17.86 7.6 17.51 8.65 17.41 8.91C18.05 9.62 18.44 10.53 18.44 11.65C18.44 15.57 16.08 16.44 13.84 16.7C14.2 17.02 14.52 17.65 14.52 18.62V21.44C14.52 21.71 14.7 22.03 15.21 21.93C19.17 20.57 22.04 16.75 22.04 12.23C22 6.58 17.52 2 12 2Z" />
        </svg>
    );
}

function TwitterIcon() {
    return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="M22 5.9C21.3 6.2 20.6 6.4 19.8 6.5C20.6 6 21.2 5.3 21.5 4.4C20.8 4.8 20 5.1 19.1 5.3C18.4 4.5 17.4 4 16.3 4C14.2 4 12.5 5.8 12.5 8C12.5 8.3 12.5 8.6 12.6 8.9C9.4 8.7 6.6 7.1 4.7 4.7C4.4 5.3 4.2 6 4.2 6.8C4.2 8.2 4.9 9.4 6 10.1C5.4 10.1 4.8 9.9 4.3 9.6V9.7C4.3 11.6 5.6 13.2 7.4 13.6C7.1 13.7 6.7 13.8 6.3 13.8C6.1 13.8 5.8 13.8 5.6 13.7C6.1 15.3 7.5 16.5 9.2 16.5C7.9 17.6 6.2 18.2 4.4 18.2C4.1 18.2 3.8 18.2 3.5 18.1C5.2 19.2 7.3 19.9 9.5 19.9C16.7 19.9 20.7 13.6 20.7 8.1V7.6C21.2 7.1 21.7 6.5 22 5.9Z" />
        </svg>
    );
}

export function Footer() {
    return (
        <footer className="site-footer">
            <div className="site-footer__container">
                <div className="site-footer__content">
                    <section className="site-footer__about">
                        <Link to="/" className="site-footer__brand">
                            {'<M/>'}
                        </Link>

                        <p className="site-footer__description">
                            Seu portal de tecnologia com artigos, tutoriais e novidades do mundo
                            tech.
                        </p>
                    </section>

                    <section>
                        <h2 className="site-footer__title">Navegação</h2>

                        <nav className="site-footer__navigation">
                            <Link to="/">Home</Link>
                            <Link to="/articles">Artigos</Link>
                            <Link to="/dashboard">Dashboard</Link>
                        </nav>
                    </section>

                    <section>
                        <h2 className="site-footer__title">Redes Sociais</h2>

                        <div className="site-footer__socials">
                            <a href="#" aria-label="LinkedIn">
                                <LinkedinIcon />
                            </a>

                            <a href="#" aria-label="GitHub">
                                <GithubIcon />
                            </a>

                            <a href="#" aria-label="Twitter">
                                <TwitterIcon />
                            </a>
                        </div>
                    </section>
                </div>

                <div className="site-footer__bottom">
                    © 2025 TechBlog. Todos os direitos reservados.
                </div>
            </div>
        </footer>
    );
}
