import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';

import { useAuth } from '../contexts/useAuth';
import {
    deleteMyArticle,
    getDashboardData,
    type DashboardActivity,
    type DashboardArticle,
    type DashboardMetrics,
} from '../services/dashboard.service';
import { getUserProfileImageUrl } from '../utils/profile-image';

import './DashboardPage.css';

const EMPTY_METRICS: DashboardMetrics = {
    articleCount: 0,
    engagementCount: 0,
    likeCount: 0,
    averageReadingTimeMinutes: 0,
};

function ArticleIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="23"
            height="23"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M6 3H15L19 7V21H6V3Z" />
            <path d="M15 3V7H19" />
            <path d="M9 12H16" />
            <path d="M9 16H16" />
        </svg>
    );
}

function CommentIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="23"
            height="23"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M21 15A4 4 0 0 1 17 19H8L3 22V7A4 4 0 0 1 7 3H17A4 4 0 0 1 21 7V15Z" />
        </svg>
    );
}

function HeartIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="23"
            height="23"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M20.8 4.6A5.5 5.5 0 0 0 13 4.6L12 5.6L11 4.6A5.5 5.5 0 0 0 3.2 12.4L12 21L20.8 12.4A5.5 5.5 0 0 0 20.8 4.6Z" />
        </svg>
    );
}

function TrendIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="23"
            height="23"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M3 17L9 11L13 15L21 7" />
            <path d="M15 7H21V13" />
        </svg>
    );
}

function SettingsIcon() {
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
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15A1.7 1.7 0 0 0 19.7 16.9L19.8 17A2 2 0 1 1 17 19.8L16.9 19.7A1.7 1.7 0 0 0 15 19.4A1.7 1.7 0 0 0 14 21V21.2A2 2 0 1 1 10 21.2V21A1.7 1.7 0 0 0 9 19.4A1.7 1.7 0 0 0 7.1 19.7L7 19.8A2 2 0 1 1 4.2 17L4.3 16.9A1.7 1.7 0 0 0 4.6 15A1.7 1.7 0 0 0 3 14H2.8A2 2 0 1 1 2.8 10H3A1.7 1.7 0 0 0 4.6 9A1.7 1.7 0 0 0 4.3 7.1L4.2 7A2 2 0 1 1 7 4.2L7.1 4.3A1.7 1.7 0 0 0 9 4.6A1.7 1.7 0 0 0 10 3V2.8A2 2 0 1 1 14 2.8V3A1.7 1.7 0 0 0 15 4.6A1.7 1.7 0 0 0 16.9 4.3L17 4.2A2 2 0 1 1 19.8 7L19.7 7.1A1.7 1.7 0 0 0 19.4 9A1.7 1.7 0 0 0 21 10H21.2A2 2 0 1 1 21.2 14H21A1.7 1.7 0 0 0 19.4 15Z" />
        </svg>
    );
}

function PlusIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
        >
            <path d="M12 5V19" />
            <path d="M5 12H19" />
        </svg>
    );
}

function EditIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="17"
            height="17"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M12 20H4V12L15.5 0.5L23.5 8.5L12 20Z" />
            <path d="M13 3L21 11" />
        </svg>
    );
}

function TrashIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="17"
            height="17"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M3 6H21" />
            <path d="M8 6V3H16V6" />
            <path d="M19 6L18 21H6L5 6" />
            <path d="M10 11V17" />
            <path d="M14 11V17" />
        </svg>
    );
}

function SmallCommentIcon() {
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
            <path d="M21 15A4 4 0 0 1 17 19H8L3 22V7A4 4 0 0 1 7 3H17A4 4 0 0 1 21 7V15Z" />
        </svg>
    );
}

function SmallHeartIcon() {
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
            <path d="M20.8 4.6A5.5 5.5 0 0 0 13 4.6L12 5.6L11 4.6A5.5 5.5 0 0 0 3.2 12.4L12 21L20.8 12.4A5.5 5.5 0 0 0 20.8 4.6Z" />
        </svg>
    );
}

function formatDate(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'Data não informada';
    }

    return new Intl.DateTimeFormat('pt-BR').format(date);
}

function formatRelativeTime(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'Agora';
    }

    const differenceInSeconds = Math.round((date.getTime() - Date.now()) / 1000);

    const formatter = new Intl.RelativeTimeFormat('pt-BR', {
        numeric: 'auto',
    });

    const absoluteSeconds = Math.abs(differenceInSeconds);

    if (absoluteSeconds < 60) {
        return formatter.format(differenceInSeconds, 'second');
    }

    const differenceInMinutes = Math.round(differenceInSeconds / 60);

    if (Math.abs(differenceInMinutes) < 60) {
        return formatter.format(differenceInMinutes, 'minute');
    }

    const differenceInHours = Math.round(differenceInMinutes / 60);

    if (Math.abs(differenceInHours) < 24) {
        return formatter.format(differenceInHours, 'hour');
    }

    const differenceInDays = Math.round(differenceInHours / 24);

    return formatter.format(differenceInDays, 'day');
}

function getInitials(fullName: string): string {
    return fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

interface ActivityAvatarProps {
    activity: DashboardActivity;
}

function ActivityAvatar({ activity }: ActivityAvatarProps) {
    const imageUrl = getUserProfileImageUrl(activity.user);

    const [hasImageError, setHasImageError] = useState(false);

    if (hasImageError) {
        return <span aria-hidden="true">{getInitials(activity.user.fullName)}</span>;
    }

    return (
        <img
            src={imageUrl}
            alt={`Foto de ${activity.user.fullName}`}
            onError={() => {
                setHasImageError(true);
            }}
        />
    );
}

interface MetricCardProps {
    label: string;
    value: string | number;
    icon: React.ReactNode;
}

function MetricCard({ label, value, icon }: MetricCardProps) {
    return (
        <article className="dashboard-metric">
            <div className="dashboard-metric__top">
                <span>{label}</span>

                <div aria-hidden="true">{icon}</div>
            </div>

            <strong>{value}</strong>
        </article>
    );
}

export function DashboardPage() {
    const { user, isAuthenticated, isInitializing } = useAuth();

    const [metrics, setMetrics] = useState<DashboardMetrics>(EMPTY_METRICS);

    const [articles, setArticles] = useState<DashboardArticle[]>([]);

    const [activities, setActivities] = useState<DashboardActivity[]>([]);

    const [isLoading, setIsLoading] = useState(true);

    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const [deletingArticleIds, setDeletingArticleIds] = useState<Set<number>>(() => new Set());

    const loadDashboard = useCallback(async () => {
        setIsLoading(true);
        setErrorMessage(null);

        try {
            const data = await getDashboardData();

            setMetrics(data.metrics);
            setArticles(data.articles);
            setActivities(data.activities);
        } catch (error) {
            setErrorMessage(
                error instanceof Error ? error.message : 'Não foi possível carregar o dashboard.',
            );
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isInitializing || !isAuthenticated) {
            return;
        }

        let isCancelled = false;

        async function initializeDashboard() {
            try {
                const data = await getDashboardData();

                if (isCancelled) {
                    return;
                }

                setMetrics(data.metrics);
                setArticles(data.articles);
                setActivities(data.activities);
            } catch (error) {
                if (isCancelled) {
                    return;
                }

                setErrorMessage(
                    error instanceof Error
                        ? error.message
                        : 'Não foi possível carregar o dashboard.',
                );
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        }

        void initializeDashboard();

        return () => {
            isCancelled = true;
        };
    }, [isAuthenticated, isInitializing]);

    function setArticleDeleting(articleId: number, isDeleting: boolean) {
        setDeletingArticleIds((currentIds) => {
            const nextIds = new Set(currentIds);

            if (isDeleting) {
                nextIds.add(articleId);
            } else {
                nextIds.delete(articleId);
            }

            return nextIds;
        });
    }

    async function handleDeleteArticle(article: DashboardArticle) {
        const shouldDelete = window.confirm(
            `Excluir o artigo "${article.title}"? Essa ação não poderá ser desfeita.`,
        );

        if (!shouldDelete) {
            return;
        }

        if (deletingArticleIds.has(article.id)) {
            return;
        }

        setArticleDeleting(article.id, true);
        setErrorMessage(null);

        try {
            await deleteMyArticle(article.id);

            const updatedData = await getDashboardData();

            setMetrics(updatedData.metrics);
            setArticles(updatedData.articles);
            setActivities(updatedData.activities);
        } catch (error) {
            setErrorMessage(
                error instanceof Error ? error.message : 'Não foi possível excluir o artigo.',
            );
        } finally {
            setArticleDeleting(article.id, false);
        }
    }

    if (isInitializing) {
        return (
            <main className="dashboard-page">
                <div className="dashboard-page__feedback">Carregando sua sessão...</div>
            </main>
        );
    }

    if (!isAuthenticated || !user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{
                    from: '/dashboard',
                }}
            />
        );
    }

    return (
        <main className="dashboard-page">
            <div className="dashboard-page__container">
                <header className="dashboard-page__header">
                    <div>
                        <h1>Dashboard</h1>

                        <p>Bem-vindo de volta, {user.fullName}!</p>
                    </div>

                    <div className="dashboard-page__actions">
                        <Link to="/settings" className="dashboard-page__settings">
                            <SettingsIcon />
                            Configurações
                        </Link>

                        <Link to="/articles/new" className="dashboard-page__new-article">
                            <PlusIcon />
                            Novo Artigo
                        </Link>
                    </div>
                </header>

                {errorMessage && (
                    <div className="dashboard-page__error" role="alert">
                        <span>{errorMessage}</span>

                        <button
                            type="button"
                            onClick={() => {
                                void loadDashboard();
                            }}
                        >
                            Tentar novamente
                        </button>
                    </div>
                )}

                {isLoading ? (
                    <div className="dashboard-page__feedback">Carregando dashboard...</div>
                ) : (
                    <>
                        <section className="dashboard-metrics" aria-label="Resumo do dashboard">
                            <MetricCard
                                label="Total de Artigos"
                                value={metrics.articleCount}
                                icon={<ArticleIcon />}
                            />

                            <MetricCard
                                label="Engajamento"
                                value={metrics.engagementCount}
                                icon={<CommentIcon />}
                            />

                            <MetricCard
                                label="Curtidas"
                                value={metrics.likeCount}
                                icon={<HeartIcon />}
                            />

                            <MetricCard
                                label="Tempo médio de leitura"
                                value={`${metrics.averageReadingTimeMinutes} min`}
                                icon={<TrendIcon />}
                            />
                        </section>

                        <div className="dashboard-content">
                            <section className="dashboard-panel dashboard-articles">
                                <header className="dashboard-panel__header">
                                    <h2>Meus Artigos</h2>
                                </header>

                                {articles.length === 0 ? (
                                    <div className="dashboard-panel__empty">
                                        <p>Você ainda não publicou nenhum artigo.</p>

                                        <Link to="/articles/new">Criar primeiro artigo</Link>
                                    </div>
                                ) : (
                                    <div className="dashboard-articles__list">
                                        {articles.map((article) => {
                                            const isDeleting = deletingArticleIds.has(article.id);

                                            return (
                                                <article
                                                    key={article.id}
                                                    className="dashboard-article"
                                                >
                                                    <Link
                                                        to={`/articles/${article.id}`}
                                                        className="dashboard-article__cover"
                                                        aria-label={`Abrir ${article.title}`}
                                                    >
                                                        <img src={article.coverImageUrl} alt="" />
                                                    </Link>

                                                    <div className="dashboard-article__content">
                                                        <Link
                                                            to={`/articles/${article.id}`}
                                                            className="dashboard-article__title"
                                                        >
                                                            {article.title}
                                                        </Link>

                                                        <p>{article.summary}</p>

                                                        <div className="dashboard-article__metadata">
                                                            <span>
                                                                {formatDate(article.createdAt)}
                                                            </span>

                                                            <span aria-hidden="true">•</span>

                                                            <span>
                                                                <SmallCommentIcon />

                                                                {article.commentCount}
                                                            </span>

                                                            <span aria-hidden="true">•</span>

                                                            <span>
                                                                <SmallHeartIcon />

                                                                {article.likeCount}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="dashboard-article__actions">
                                                        <Link
                                                            to={`/articles/${article.id}/edit`}
                                                            className="dashboard-article__edit"
                                                        >
                                                            <EditIcon />
                                                            Editar
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            className="dashboard-article__delete"
                                                            disabled={isDeleting}
                                                            onClick={() => {
                                                                void handleDeleteArticle(article);
                                                            }}
                                                        >
                                                            <TrashIcon />

                                                            {isDeleting
                                                                ? 'Excluindo...'
                                                                : 'Excluir'}
                                                        </button>
                                                    </div>
                                                </article>
                                            );
                                        })}
                                    </div>
                                )}
                            </section>

                            <aside className="dashboard-panel dashboard-activity">
                                <header className="dashboard-panel__header">
                                    <h2>Atividade Recente</h2>
                                </header>

                                {activities.length === 0 ? (
                                    <div className="dashboard-panel__empty">
                                        <p>Nenhuma atividade recente.</p>
                                    </div>
                                ) : (
                                    <div className="dashboard-activity__list">
                                        {activities.map((activity) => (
                                            <article
                                                key={activity.commentId}
                                                className="dashboard-activity__item"
                                            >
                                                <div className="dashboard-activity__avatar">
                                                    <ActivityAvatar activity={activity} />
                                                </div>

                                                <div className="dashboard-activity__content">
                                                    <p>
                                                        <strong>{activity.user.fullName}</strong>{' '}
                                                        comentou em
                                                    </p>

                                                    <Link to={`/articles/${activity.article.id}`}>
                                                        {activity.article.title}
                                                    </Link>

                                                    <span>
                                                        <SmallCommentIcon />

                                                        {formatRelativeTime(activity.createdAt)}
                                                    </span>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                )}
                            </aside>
                        </div>
                    </>
                )}
            </div>
        </main>
    );
}
