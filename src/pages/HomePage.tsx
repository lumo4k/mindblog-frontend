import { Link } from 'react-router-dom';

import './HomePage.css';

export function HomePage() {
    return (
        <div className="home-page">
            <section className="home-hero">
                <div className="home-hero__content">
                    <h1 className="home-hero__title">
                        Explore o Futuro da
                        <span>Tecnologia</span>
                    </h1>

                    <p className="home-hero__description">
                        Artigos sobre IA, desenvolvimento,
                        <br />
                        DevOps e as últimas tendências
                        <br />
                        tecnológicas
                    </p>

                    <div className="home-hero__actions">
                        <Link
                            to="/articles"
                            className="home-hero__primary-button"
                        >
                            Explorar Artigos
                        </Link>

                        <Link
                            to="/register"
                            className="home-hero__secondary-button"
                        >
                            Começar a Escrever
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}