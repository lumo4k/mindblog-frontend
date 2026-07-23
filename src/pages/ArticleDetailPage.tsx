import { useEffect, useState, type SubmitEvent } from 'react';
import ReactMarkdown from 'react-markdown';
import { Link, useNavigate, useParams } from 'react-router-dom';

import {
    createArticleComment,
    getArticleById,
    getArticleComments,
    likeArticleComment,
    unlikeArticleComment,
    type ArticleComment,
    type ArticleDetail,
} from '../services/article.service';

import './ArticleDetailPage.css';
import { useAuth } from '../contexts/useAuth';

function ArrowLeftIcon() {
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
            <path d="M19 12H5" />
            <path d="M11 18L5 12L11 6" />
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

function HeartIcon({ filled = false }: { filled?: boolean }) {
    return (
        <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill={filled ? 'currentColor' : 'none'}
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

function EyeIcon() {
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
            <path d="M2.5 12C4.7 7.9 8 6 12 6C16 6 19.3 7.9 21.5 12C19.3 16.1 16 18 12 18C8 18 4.7 16.1 2.5 12Z" />
            <circle cx="12" cy="12" r="2.5" />
        </svg>
    );
}

function CommentIcon() {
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
            <path d="M5 18L3 21V5C3 3.9 3.9 3 5 3H19C20.1 3 21 3.9 21 5V15C21 16.1 20.1 17 19 17H7L5 18Z" />
        </svg>
    );
}

function BookmarkIcon() {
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
            <path d="M6 4C6 2.9 6.9 2 8 2H16C17.1 2 18 2.9 18 4V21L12 17L6 21V4Z" />
        </svg>
    );
}

function ShareIcon() {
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
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />

            <path d="M8.7 10.7L15.3 6.3" />
            <path d="M8.7 13.3L15.3 17.7" />
        </svg>
    );
}

function getInitials(name: string): string {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

export function ArticleDetailPage() {
    const { articleId } = useParams<{
        articleId: string;
    }>();

    const navigate = useNavigate();

    const { isAuthenticated, isInitializing } = useAuth();

    const [article, setArticle] = useState<ArticleDetail | null>(null);

    const [comments, setComments] = useState<ArticleComment[]>([]);

    const [isLoading, setIsLoading] = useState(true);

    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const [shareMessage, setShareMessage] = useState<string | null>(null);

    const [commentContent, setCommentContent] = useState('');

    const [commentErrorMessage, setCommentErrorMessage] = useState<string | null>(null);

    const [isSubmittingComment, setIsSubmittingComment] = useState(false);

    const [pendingCommentLikeIds, setPendingCommentLikeIds] = useState<Set<number>>(
        () => new Set(),
    );

    const [commentLikeErrorMessage, setCommentLikeErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        let isCancelled = false;

        async function loadArticle() {
            const parsedArticleId = Number(articleId);

            if (!Number.isInteger(parsedArticleId) || parsedArticleId <= 0) {
                setErrorMessage('Artigo inválido');
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            setErrorMessage(null);

            try {
                const [articleResponse, commentsResponse] = await Promise.all([
                    getArticleById(parsedArticleId),
                    getArticleComments(parsedArticleId),
                ]);

                if (isCancelled) {
                    return;
                }

                setArticle(articleResponse);
                setComments(commentsResponse);
            } catch (error) {
                if (isCancelled) {
                    return;
                }

                setErrorMessage(
                    error instanceof Error ? error.message : 'Não foi possível carregar o artigo',
                );
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        }

        void loadArticle();

        return () => {
            isCancelled = true;
        };
    }, [articleId]);

    async function handleShare() {
        if (!article) {
            return;
        }

        const shareData = {
            title: article.title,
            text: article.summary,
            url: window.location.href,
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
                return;
            }

            await navigator.clipboard.writeText(window.location.href);

            setShareMessage('Link copiado');

            window.setTimeout(() => {
                setShareMessage(null);
            }, 2000);
        } catch {
            setShareMessage('Não foi possível compartilhar');

            window.setTimeout(() => {
                setShareMessage(null);
            }, 2000);
        }
    }

    async function handleCommentSubmit(event: SubmitEvent) {
        event.preventDefault();

        if (!article) {
            return;
        }

        const normalizedContent = commentContent.trim();

        if (!normalizedContent) {
            setCommentErrorMessage('Escreva um comentário antes de publicar.');

            return;
        }

        setIsSubmittingComment(true);
        setCommentErrorMessage(null);

        try {
            const createdComment = await createArticleComment(article.id, normalizedContent);

            setComments((currentComments) => [createdComment, ...currentComments]);

            setArticle((currentArticle) => {
                if (!currentArticle) {
                    return currentArticle;
                }

                return {
                    ...currentArticle,
                    commentCount: currentArticle.commentCount + 1,
                };
            });

            setCommentContent('');
        } catch (error) {
            setCommentErrorMessage(
                error instanceof Error ? error.message : 'Não foi possível publicar o comentário.',
            );
        } finally {
            setIsSubmittingComment(false);
        }
    }

    if (isLoading) {
        return (
            <main className="article-detail-page">
                <div className="article-detail-page__feedback">Carregando artigo...</div>
            </main>
        );
    }

    if (errorMessage || !article) {
        return (
            <main className="article-detail-page">
                <div className="article-detail-page__feedback article-detail-page__feedback--error">
                    <p>{errorMessage ?? 'Artigo não encontrado'}</p>

                    <Link to="/articles">Voltar aos artigos</Link>
                </div>
            </main>
        );
    }

    function updatePendingCommentLike(commentId: number, isPending: boolean) {
        setPendingCommentLikeIds((currentCommentIds) => {
            const nextCommentIds = new Set(currentCommentIds);

            if (isPending) {
                nextCommentIds.add(commentId);
            } else {
                nextCommentIds.delete(commentId);
            }

            return nextCommentIds;
        });
    }

    async function handleCommentLike(commentId: number) {
        if (!article) {
            return;
        }

        if (!isAuthenticated) {
            navigate('/login', {
                state: {
                    from: `/articles/${article.id}`,
                },
            });

            return;
        }

        if (pendingCommentLikeIds.has(commentId)) {
            return;
        }

        const selectedComment = comments.find((comment) => comment.id === commentId);

        if (!selectedComment) {
            return;
        }

        updatePendingCommentLike(commentId, true);
        setCommentLikeErrorMessage(null);

        try {
            if (selectedComment.likedByMe) {
                await unlikeArticleComment(commentId);
            } else {
                await likeArticleComment(commentId);
            }

            setComments((currentComments) =>
                currentComments.map((comment) => {
                    if (comment.id !== commentId) {
                        return comment;
                    }

                    const nextLikedByMe = !comment.likedByMe;

                    return {
                        ...comment,
                        likedByMe: nextLikedByMe,
                        likeCount: Math.max(0, comment.likeCount + (nextLikedByMe ? 1 : -1)),
                    };
                }),
            );
        } catch (error) {
            setCommentLikeErrorMessage(
                error instanceof Error ? error.message : 'Não foi possível atualizar a curtida.',
            );
        } finally {
            updatePendingCommentLike(commentId, false);
        }
    }

    return (
        <main className="article-detail-page">
            <div className="article-detail-page__container">
                <Link to="/articles" className="article-detail-page__back">
                    <ArrowLeftIcon />
                    Voltar aos Artigos
                </Link>

                <div className="article-detail-page__divider" />

                <article className="article-detail">
                    <header className="article-detail__header">
                        <span className="article-detail__category">{article.category.name}</span>

                        <h1 className="article-detail__title">{article.title}</h1>

                        <p className="article-detail__summary">{article.summary}</p>

                        <div className="article-detail__author-row">
                            <div className="article-detail__author">
                                {article.author.profileImageUrl ? (
                                    <img
                                        src={article.author.profileImageUrl}
                                        alt={`Foto de ${article.author.fullName}`}
                                        className="article-detail__avatar"
                                    />
                                ) : (
                                    <div
                                        className="article-detail__avatar article-detail__avatar--fallback"
                                        aria-hidden="true"
                                    >
                                        {getInitials(article.author.fullName)}
                                    </div>
                                )}

                                <div className="article-detail__author-info">
                                    <strong>{article.author.fullName}</strong>

                                    <div className="article-detail__author-meta">
                                        <span>{article.publishedAt}</span>

                                        <span
                                            className="article-detail__meta-separator"
                                            aria-hidden="true"
                                        >
                                            •
                                        </span>

                                        <span>
                                            <ClockIcon />
                                            {article.readingTimeMinutes}
                                            min
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="article-detail__actions">
                                <button
                                    type="button"
                                    aria-label="Curtir artigo"
                                    aria-pressed={article.likedByMe}
                                    title="Curtir"
                                >
                                    <HeartIcon filled={article.likedByMe} />
                                </button>

                                <button type="button" aria-label="Salvar artigo" title="Salvar">
                                    <BookmarkIcon />
                                </button>

                                <button
                                    type="button"
                                    aria-label="Compartilhar artigo"
                                    title="Compartilhar"
                                    onClick={() => {
                                        void handleShare();
                                    }}
                                >
                                    <ShareIcon />
                                </button>
                            </div>
                        </div>

                        {shareMessage && (
                            <p className="article-detail__share-message" aria-live="polite">
                                {shareMessage}
                            </p>
                        )}

                        <div className="article-detail__metrics">
                            <span>
                                <HeartIcon filled={article.likedByMe} />
                                {article.likeCount}{' '}
                                {article.likeCount === 1 ? 'curtida' : 'curtidas'}
                            </span>

                            <span>
                                <EyeIcon />
                                {article.viewCount} visualizações
                            </span>

                            <span>
                                <CommentIcon />
                                {article.commentCount}{' '}
                                {article.commentCount === 1 ? 'comentário' : 'comentários'}
                            </span>
                        </div>
                    </header>

                    <div className="article-detail__cover">
                        <img src={article.coverImageUrl} alt={`Capa do artigo ${article.title}`} />
                    </div>

                    <div className="article-detail__content">
                        <ReactMarkdown>{article.content}</ReactMarkdown>
                    </div>

                    {article.tags.length > 0 && (
                        <div className="article-detail__tags">
                            {article.tags.map((tag) => (
                                <span key={tag.id}>{tag.name}</span>
                            ))}
                        </div>
                    )}

                    <section className="article-comments">
                        <h2 className="article-comments__title">
                            Comentário ({article.commentCount})
                        </h2>

                        {isInitializing ? (
                            <div className="article-comments__login">
                                <p>Verificando sua sessão...</p>
                            </div>
                        ) : isAuthenticated ? (
                            <form
                                className="article-comments__form"
                                onSubmit={(event) => {
                                    void handleCommentSubmit(event);
                                }}
                            >
                                <label htmlFor="commentContent">Escreva seu comentário</label>

                                <textarea
                                    id="commentContent"
                                    name="commentContent"
                                    placeholder="Compartilhe sua opinião sobre o artigo..."
                                    value={commentContent}
                                    disabled={isSubmittingComment}
                                    onChange={(event) => {
                                        setCommentContent(event.target.value);

                                        setCommentErrorMessage(null);
                                    }}
                                />

                                {commentErrorMessage && (
                                    <p className="article-comments__form-error" role="alert">
                                        {commentErrorMessage}
                                    </p>
                                )}

                                <div className="article-comments__form-footer">
                                    <span>{commentContent.length} caracteres</span>

                                    <button type="submit" disabled={isSubmittingComment}>
                                        {isSubmittingComment
                                            ? 'Publicando...'
                                            : 'Publicar Comentário'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="article-comments__login">
                                <p>Faça login para comentar</p>

                                <Link
                                    to="/login"
                                    state={{
                                        from: `/articles/${article.id}`,
                                    }}
                                >
                                    Fazer login
                                </Link>
                            </div>
                        )}

                        {commentLikeErrorMessage && (
                            <p className="article-comments__like-error" role="alert">
                                {commentLikeErrorMessage}
                            </p>
                        )}

                        <div className="article-comments__list">
                            {comments.map((comment) => (
                                <article key={comment.id} className="article-comment">
                                    <header className="article-comment__header">
                                        <div className="article-comment__user">
                                            {comment.user.profileImageUrl ? (
                                                <img
                                                    src={comment.user.profileImageUrl}
                                                    alt={`Foto de ${comment.user.fullName}`}
                                                    className="article-comment__avatar"
                                                />
                                            ) : (
                                                <div
                                                    className="article-comment__avatar article-comment__avatar--fallback"
                                                    aria-hidden="true"
                                                >
                                                    {getInitials(comment.user.fullName)}
                                                </div>
                                            )}

                                            <div>
                                                <strong>{comment.user.fullName}</strong>

                                                <time dateTime={comment.createdAt}>
                                                    {comment.publishedAt}
                                                </time>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            className="article-comment__like"
                                            aria-label={
                                                comment.likedByMe
                                                    ? 'Remover curtida do comentário'
                                                    : 'Curtir comentário'
                                            }
                                            aria-pressed={comment.likedByMe}
                                            disabled={pendingCommentLikeIds.has(comment.id)}
                                            onClick={() => {
                                                void handleCommentLike(comment.id);
                                            }}
                                        >
                                            <HeartIcon filled={comment.likedByMe} />

                                            <span>{comment.likeCount}</span>
                                        </button>
                                    </header>

                                    <p className="article-comment__content">{comment.content}</p>
                                </article>
                            ))}

                            {comments.length === 0 && (
                                <p className="article-comments__empty">
                                    Este artigo ainda não possui comentários.
                                </p>
                            )}
                        </div>
                    </section>
                </article>
            </div>
        </main>
    );
}
