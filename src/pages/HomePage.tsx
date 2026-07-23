import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { ArticleCard } from '../components/articles/ArticleCard';
import {
    getFeaturedArticles,
    getRecentArticles,
    type FeaturedArticle,
    type RecentArticle,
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

function EnvelopeIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="24"
            height="24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <rect
                x="3"
                y="5"
                width="18"
                height="14"
                rx="1"
            />

            <path d="M4 7L12 13L20 7" />
        </svg>
    );
}

export function HomePage() {
    const [featuredArticles, setFeaturedArticles] =
        useState<FeaturedArticle[]>([]);

    const [isLoading, setIsLoading] =
        useState(true);

    const [errorMessage, setErrorMessage] =
        useState<string | null>(null);

    const [recentArticles, setRecentArticles] =
        useState<RecentArticle[]>([]);

    const [isRecentLoading, setIsRecentLoading] =
        useState(true);

    const [recentError, setRecentError] =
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

    useEffect(() => {
        let isCancelled = false;

        async function loadRecentArticles() {
            try {
                const articles =
                    await getRecentArticles();

                if (!isCancelled) {
                    setRecentArticles(articles);
                }
            } catch (error) {
                if (!isCancelled) {
                    setRecentError(
                        error instanceof Error
                            ? error.message
                            : 'Não foi possível carregar os artigos recentes',
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsRecentLoading(false);
                }
            }
        }

        void loadRecentArticles();

        return () => {
            isCancelled = true;
        };
    }, []);

    function handleNewsletterSubmit(
        event: React.FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();
    }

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
                                {featuredArticles.map(
                                    (article) => (
                                        <ArticleCard
                                            key={article.id}
                                            {...article}
                                        />
                                    ),
                                )}
                            </div>
                        )}
                </div>
            </section>

            <section className="recent-articles">
                <div className="recent-articles__container">
                    <header className="recent-articles__header">
                        <h2>Artigos Recentes</h2>

                        <p>
                            Conteúdo recente da comunidade
                        </p>
                    </header>

                    {isRecentLoading && (
                        <p className="recent-articles__feedback">
                            Carregando artigos...
                        </p>
                    )}

                    {recentError && (
                        <p className="recent-articles__feedback recent-articles__feedback--error">
                            {recentError}
                        </p>
                    )}

                    {!isRecentLoading &&
                        !recentError &&
                        recentArticles.length === 0 && (
                            <p className="recent-articles__feedback">
                                Nenhum artigo recente no momento.
                            </p>
                        )}

                    {!isRecentLoading &&
                        !recentError &&
                        recentArticles.length > 0 && (
                            <div className="recent-articles__grid">
                                {recentArticles.map(
                                    (article) => (
                                        <ArticleCard
                                            key={article.id}
                                            {...article}
                                            variant="recent"
                                        />
                                    ),
                                )}
                            </div>
                        )}
                </div>
            </section>

            <section className="newsletter-section">
                <div className="newsletter-section__container">
                    <div className="newsletter-section__icon">
                        <EnvelopeIcon />
                    </div>

                    <h2 className="newsletter-section__title">
                        Newsletter Semanal
                    </h2>

                    <p className="newsletter-section__description">
                        Receba os melhores artigos de tecnologia
                        diretamente no seu email.
                        <br />
                        Sem spam, apenas conteúdo de qualidade.
                    </p>

                    <form
                        className="newsletter-section__form"
                        onSubmit={handleNewsletterSubmit}
                    >
                        <label
                            htmlFor="newsletter-email"
                            className="newsletter-section__label"
                        >
                            Seu endereço de email
                        </label>

                        <input
                            id="newsletter-email"
                            className="newsletter-section__input"
                            name="email"
                            type="email"
                            placeholder="exemplo@email.com"
                            autoComplete="email"
                            required
                        />

                        <button
                            className="newsletter-section__button"
                            type="submit"
                        >
                            Inscrever
                        </button>
                    </form>

                    <p className="newsletter-section__note">
                        Mais de 10.000 desenvolvedores já recebem
                        nossa newsletter
                    </p>
                </div>
            </section>

            <section className="share-knowledge">
                <div className="share-knowledge__container">
                    <h2 className="share-knowledge__title">
                        Compartilhe Seu Conhecimento
                    </h2>

                    <p className="share-knowledge__description">
                        Junte-se à nossa comunidade de escritores e
                        compartilhe suas experiências e
                        <br />
                        conhecimentos em tecnologia
                    </p>

                    <Link
                        to="/register"
                        className="share-knowledge__button"
                    >
                        Criar Conta Gratuita
                    </Link>
                </div>
            </section>
        </div>
    );
}