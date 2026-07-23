import { Link } from 'react-router-dom';

import './ArticleCard.css';

interface ArticleCardProps {
    id: number;
    title: string;
    summary: string;
    category: string;
    authorName: string;
    publishedAt: string;
    readingTime?: string;
    viewCount?: number;
    likeCount?: number;
    imageUrl?: string | null;
    variant?: 'featured' | 'recent';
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

function EyeIcon() {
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
            <path d="M2.5 12C4.7 7.9 8 6 12 6C16 6 19.3 7.9 21.5 12C19.3 16.1 16 18 12 18C8 18 4.7 16.1 2.5 12Z" />
            <circle cx="12" cy="12" r="2.5" />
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

export function ArticleCard({
    id,
    title,
    summary,
    category,
    authorName,
    publishedAt,
    readingTime,
    viewCount,
    likeCount,
    imageUrl,
    variant = 'featured',
}: ArticleCardProps) {
    const isFeatured = variant === 'featured';

    return (
        <Link
            to={`/articles/${id}`}
            className={`article-card article-card--${variant}`}
            aria-label={`Ler artigo: ${title}`}
        >
            {isFeatured && (
                <div className="article-card__cover">
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={`Capa do artigo ${title}`}
                        />
                    ) : (
                        <div
                            className="article-card__cover-placeholder"
                            aria-hidden="true"
                        >
                            <span>
                                Lorem
                                <br />
                                ipsum
                            </span>
                        </div>
                    )}
                </div>
            )}

            <div className="article-card__content">
                <div className="article-card__metadata">
                    <span className="article-card__category">
                        {category}
                    </span>

                    {isFeatured && (
                        <span className="article-card__date">
                            <ClockIcon />
                            {publishedAt}
                        </span>
                    )}
                </div>

                <h3 className="article-card__title">
                    {title}
                </h3>

                <p className="article-card__summary">
                    {summary}
                </p>

                <div className="article-card__footer">
                    <span className="article-card__author">
                        {authorName}
                    </span>

                    {isFeatured ? (
                        <div className="article-card__statistics">
                            {readingTime && (
                                <span>
                                    <ClockIcon />
                                    {readingTime}
                                </span>
                            )}

                            {typeof viewCount === 'number' && (
                                <span>
                                    <EyeIcon />
                                    {viewCount}
                                </span>
                            )}

                            {typeof likeCount === 'number' && (
                                <span>
                                    <HeartIcon />
                                    {likeCount}
                                </span>
                            )}
                        </div>
                    ) : (
                        <span className="article-card__date">
                            <ClockIcon />
                            {publishedAt}
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
}