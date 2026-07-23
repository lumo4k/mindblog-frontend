import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { ArticleCard } from '../components/articles/ArticleCard';
import { getArticlesPage, type ArticleListItem } from '../services/article.service';

import './ArticlesPage.css';

type ViewMode = 'cards' | 'list';

function SearchIcon() {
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
            <circle cx="11" cy="11" r="7" />
            <path d="M16.5 16.5L21 21" />
        </svg>
    );
}

function FilterIcon() {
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
            <path d="M3 5H21" />
            <path d="M6 12H18" />
            <path d="M10 19H14" />
        </svg>
    );
}

function GridIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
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

function ListIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            aria-hidden="true"
        >
            <rect x="3" y="4" width="4" height="4" />
            <rect x="3" y="10" width="4" height="4" />
            <rect x="3" y="16" width="4" height="4" />

            <path d="M11 6H21" />
            <path d="M11 12H21" />
            <path d="M11 18H21" />
        </svg>
    );
}

function ClockIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7V12L15 14" />
        </svg>
    );
}

function HeartIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M20.8 4.7C18.8 2.8 15.6 2.8 13.7 4.8L12 6.5L10.3 4.8C8.4 2.8 5.2 2.8 3.2 4.7C1.1 6.8 1.1 10.1 3.2 12.2L12 21L20.8 12.2C22.9 10.1 22.9 6.8 20.8 4.7Z" />
        </svg>
    );
}

function CommentIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M5 18L3 21V5C3 3.9 3.9 3 5 3H19C20.1 3 21 3.9 21 5V15C21 16.1 20.1 17 19 17H7L5 18Z" />
        </svg>
    );
}

function mergeArticles(
    currentArticles: ArticleListItem[],
    newArticles: ArticleListItem[],
): ArticleListItem[] {
    const articlesById = new Map<number, ArticleListItem>();

    for (const article of currentArticles) {
        articlesById.set(article.id, article);
    }

    for (const article of newArticles) {
        articlesById.set(article.id, article);
    }

    return Array.from(articlesById.values());
}

export function ArticlesPage() {
    const [viewMode, setViewMode] = useState<ViewMode>('cards');

    const [articles, setArticles] = useState<ArticleListItem[]>([]);

    const [currentPage, setCurrentPage] = useState(1);

    const [totalPages, setTotalPages] = useState(1);

    const [isLoading, setIsLoading] = useState(true);

    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const [retryCount, setRetryCount] = useState(0);

    const loaderRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        let isCancelled = false;

        async function loadArticles() {
            setIsLoading(true);
            setErrorMessage(null);

            try {
                const response = await getArticlesPage(currentPage);

                if (isCancelled) {
                    return;
                }

                setArticles((currentArticles) => mergeArticles(currentArticles, response.articles));

                setTotalPages(response.pagination.totalPages);
            } catch (error) {
                if (isCancelled) {
                    return;
                }

                setErrorMessage(
                    error instanceof Error ? error.message : 'Não foi possível carregar os artigos',
                );
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        }

        void loadArticles();

        return () => {
            isCancelled = true;
        };
    }, [currentPage, retryCount]);

    useEffect(() => {
        const loaderElement = loaderRef.current;

        if (!loaderElement || isLoading || currentPage >= totalPages) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const firstEntry = entries[0];

                if (!firstEntry?.isIntersecting) {
                    return;
                }

                setCurrentPage((page) => Math.min(page + 1, totalPages));
            },
            {
                root: null,
                rootMargin: '300px 0px',
                threshold: 0,
            },
        );

        observer.observe(loaderElement);

        return () => {
            observer.disconnect();
        };
    }, [currentPage, totalPages, isLoading]);

    const hasMorePages = currentPage < totalPages;

    return (
        <main className="articles-page">
            <div className="articles-page__container">
                <header className="articles-page__header">
                    <h1>Todos os Artigos</h1>

                    <p>Explore nossa coleção completa de artigos técnicos</p>
                </header>

                <div className="articles-page__controls">
                    <label className="articles-page__search">
                        <span className="articles-page__control-label">Buscar artigos</span>

                        <SearchIcon />

                        <input
                            type="search"
                            placeholder="Buscar artigos..."
                            aria-label="Buscar artigos"
                        />
                    </label>

                    <div className="articles-page__control-group">
                        <label className="articles-page__filter">
                            <span className="articles-page__control-label">
                                Filtrar por categoria
                            </span>

                            <FilterIcon />

                            <select defaultValue="all" aria-label="Filtrar por categoria">
                                <option value="all">Todas as categorias</option>

                                <option value="development">Desenvolvimento Web</option>

                                <option value="devops">DevOps</option>

                                <option value="ai">Inteligência Artificial</option>

                                <option value="mobile">Mobile</option>

                                <option value="security">Segurança</option>
                            </select>
                        </label>

                        <div
                            className="articles-page__view-options"
                            aria-label="Modo de visualização"
                        >
                            <button
                                type="button"
                                className={
                                    viewMode === 'cards'
                                        ? 'articles-page__view-button articles-page__view-button--active'
                                        : 'articles-page__view-button'
                                }
                                aria-label="Visualizar em cards"
                                aria-pressed={viewMode === 'cards'}
                                onClick={() => {
                                    setViewMode('cards');
                                }}
                            >
                                <GridIcon />
                            </button>

                            <button
                                type="button"
                                className={
                                    viewMode === 'list'
                                        ? 'articles-page__view-button articles-page__view-button--active'
                                        : 'articles-page__view-button'
                                }
                                aria-label="Visualizar em lista"
                                aria-pressed={viewMode === 'list'}
                                onClick={() => {
                                    setViewMode('list');
                                }}
                            >
                                <ListIcon />
                            </button>
                        </div>
                    </div>
                </div>

                {articles.length > 0 && (
                    <>
                        {viewMode === 'cards' ? (
                            <div className="articles-page__grid">
                                {articles.map((article) => (
                                    <ArticleCard
                                        key={article.id}
                                        id={article.id}
                                        title={article.title}
                                        summary={article.summary}
                                        category={article.category}
                                        authorName={article.authorName}
                                        publishedAt={article.publishedAt}
                                        likeCount={article.likeCount}
                                        imageUrl={article.imageUrl}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="articles-page__list">
                                {articles.map((article) => (
                                    <Link
                                        key={article.id}
                                        to={`/articles/${article.id}`}
                                        className="article-list-item"
                                        aria-label={`Ler artigo: ${article.title}`}
                                    >
                                        <div className="article-list-item__cover">
                                            <img
                                                src={article.imageUrl}
                                                alt={`Capa do artigo ${article.title}`}
                                            />
                                        </div>

                                        <div className="article-list-item__content">
                                            <div className="article-list-item__top">
                                                <span className="article-list-item__category">
                                                    {article.category}
                                                </span>

                                                <span className="article-list-item__date">
                                                    <ClockIcon />
                                                    {article.publishedAt}
                                                </span>
                                            </div>

                                            <h2 className="article-list-item__title">
                                                {article.title}
                                            </h2>

                                            <p className="article-list-item__summary">
                                                {article.summary}
                                            </p>

                                            <div className="article-list-item__footer">
                                                <span className="article-list-item__author">
                                                    {article.authorName}
                                                </span>

                                                <div className="article-list-item__statistics">
                                                    <span>
                                                        <CommentIcon />
                                                        {article.commentCount}
                                                    </span>

                                                    <span>
                                                        <HeartIcon />
                                                        {article.likeCount}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {isLoading && (
                    <p className="articles-page__feedback" aria-live="polite">
                        Carregando artigos...
                    </p>
                )}

                {errorMessage && (
                    <div
                        className="articles-page__feedback articles-page__feedback--error"
                        role="alert"
                    >
                        <p>{errorMessage}</p>

                        <button
                            type="button"
                            onClick={() => {
                                setErrorMessage(null);

                                setRetryCount((currentCount) => currentCount + 1);
                            }}
                        >
                            Tentar novamente
                        </button>
                    </div>
                )}

                {!isLoading && !errorMessage && articles.length === 0 && (
                    <p className="articles-page__feedback">Nenhum artigo encontrado.</p>
                )}

                <div ref={loaderRef} className="articles-page__scroll-trigger" aria-hidden="true" />

                {!isLoading && !errorMessage && articles.length > 0 && !hasMorePages && (
                    <p className="articles-page__end-message">Você chegou ao final dos artigos.</p>
                )}
            </div>
        </main>
    );
}
