import {
    useEffect,
    useState,
} from 'react';
import { Link } from 'react-router-dom';

import { ArticleCard } from '../components/articles/ArticleCard';
import {
    getFeaturedArticles,
    type FeaturedArticle,
} from '../services/article.service';

import './HomePage.css';

function ArrowRightIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M5 12H19" />
            <path d="M13 6L19 12L13 18" />
        </svg>
    );
}

export function HomePage() {
    const [
        featuredArticles,
        setFeaturedArticles,
    ] = useState<FeaturedArticle[]>([]);

    const [isLoading, setIsLoading] =
        useState(true);

    const [errorMessage, setErrorMessage] =
        useState<string | null>(null);

    useEffect(() => {
        let isCancelled = false;

        async function loadFeaturedArticles() {
            try {
                const articles =
                    await getFeaturedArticles();

                if (!isCancelled) {
                    setFeaturedArticles(articles);
                }
            } catch (error) {
                if (!isCancelled) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : 'Não foi possível carregar os artigos',
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        }

        void loadFeaturedArticles();

        return () => {
            isCancelled = true;
        };
    }, []);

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

            <section className="featured-articles">
                <div className="featured-articles__container">
                    <header className="featured-articles__header">
                        <div className="featured-articles__heading">
                            <h2>Artigos em Destaque</h2>

                            <p>
                                Os melhores conteúdos selecionados
                                para você
                            </p>
                        </div>

                        <Link
                            to="/articles"
                            className="featured-articles__view-all"
                        >
                            Ver todos
                            <ArrowRightIcon />
                        </Link>
                    </header>

                    {isLoading && (
    <p className="featured-articles__feedback">
        Carregando artigos...
    </p>
)}

{errorMessage && (
    <p className="featured-articles__feedback featured-articles__feedback--error">
        {errorMessage}
    </p>
)}

{!isLoading &&
    !errorMessage &&
    featuredArticles.length === 0 && (
        <p className="featured-articles__feedback">
            Nenhum artigo em destaque no momento.
        </p>
    )}

{!isLoading &&
    !errorMessage &&
    featuredArticles.length > 0 && (
        <div className="featured-articles__grid">
            {featuredArticles.map((article) => (
                <ArticleCard
                    key={article.id}
                    {...article}
                />
            ))}
        </div>
    )}
                </div>
            </section>
        </div>
    );
}