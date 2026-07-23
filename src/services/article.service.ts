import { API_URL, apiRequest } from '../api';

interface MostLikedArticleResponse {
    id: number;
    title: string;
    summary: string;
    createdAt: string;

    author: {
        id: number;
        fullName: string;
    };

    category: {
        id: number;
        name: string;
    };

    likeCount: number;
}

interface MostLikedArticlesResponse {
    articles: MostLikedArticleResponse[];
}

interface RecentArticleResponse {
    id: number;
    title: string;
    summary: string;
    createdAt: string;

    author: {
        id: number;
        fullName: string;
    };

    category: {
        id: number;
        name: string;
    };
}

interface RecentArticlesResponse {
    articles: RecentArticleResponse[];
}

export interface RecentArticle {
    id: number;
    title: string;
    summary: string;
    category: string;
    authorName: string;
    publishedAt: string;
}

export interface FeaturedArticle {
    id: number;
    title: string;
    summary: string;
    category: string;
    authorName: string;
    publishedAt: string;
    likeCount: number;
    imageUrl: string;
}

function formatArticleDate(date: string): string {
    const parsedDate = new Date(date);

    const formattedParts = new Intl.DateTimeFormat('pt-BR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).formatToParts(parsedDate);

    const day = formattedParts.find((part) => part.type === 'day')?.value ?? '';

    const month =
        formattedParts.find((part) => part.type === 'month')?.value.replace('.', '') ?? '';

    const year = formattedParts.find((part) => part.type === 'year')?.value ?? '';

    return `${day} ${month} ${year}`;
}

export async function getFeaturedArticles(): Promise<FeaturedArticle[]> {
    const response = await apiRequest<MostLikedArticlesResponse>('/articles/most-liked');

    return response.articles.map((article: MostLikedArticleResponse): FeaturedArticle => ({
        id: article.id,
        title: article.title,
        summary: article.summary,
        category: article.category.name,
        authorName: article.author.fullName,
        publishedAt: formatArticleDate(article.createdAt),
        likeCount: article.likeCount,
        imageUrl: `${API_URL}/articles/${article.id}/cover-image`,
    }));
}

export async function getRecentArticles(): Promise<RecentArticle[]> {
    const response = await apiRequest<RecentArticlesResponse>('/articles/recent');

    return response.articles.map((article: RecentArticleResponse): RecentArticle => ({
        id: article.id,
        title: article.title,
        summary: article.summary,
        category: article.category.name,
        authorName: article.author.fullName,
        publishedAt: formatArticleDate(article.createdAt),
    }));
}

interface ArticleListResponse {
    id: number;
    title: string;
    summary: string;
    coverImageUrl: string;

    author: {
        id: number;
        fullName: string;
    };

    category: {
        id: number;
        name: string;
    };

    likeCount: number;
    commentCount: number;
    createdAt: string;
}

interface ArticlesPaginationResponse {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
}

interface ArticlesPageResponse {
    articles: ArticleListResponse[];
    pagination: ArticlesPaginationResponse;
}

export interface ArticleListItem {
    id: number;
    title: string;
    summary: string;
    imageUrl: string;
    category: string;
    authorName: string;
    publishedAt: string;
    likeCount: number;
    commentCount: number;
}

export interface ArticlesPagination {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
}

export interface ArticlesPage {
    articles: ArticleListItem[];
    pagination: ArticlesPagination;
}

export async function getArticlesPage(page: number): Promise<ArticlesPage> {
    const normalizedPage = Math.max(1, Math.trunc(page));

    const response = await apiRequest<ArticlesPageResponse>(`/articles?page=${normalizedPage}`);

    return {
        articles: response.articles.map((article: ArticleListResponse): ArticleListItem => ({
            id: article.id,
            title: article.title,
            summary: article.summary,

            // A API já devolve /api/articles/:id/cover-image.
            // O proxy do Vite processará essa URL.
            imageUrl: article.coverImageUrl,

            category: article.category.name,
            authorName: article.author.fullName,

            publishedAt: formatArticleDate(article.createdAt),

            likeCount: article.likeCount,
            commentCount: article.commentCount,
        })),

        pagination: {
            page: response.pagination.page,
            pageSize: response.pagination.pageSize,
            totalItems: response.pagination.totalItems,
            totalPages: response.pagination.totalPages,
        },
    };
}

interface ArticleDetailResponse {
    article: {
        id: number;
        title: string;
        summary: string;
        content: string;
        viewCount: number;
        likeCount: number;
        commentCount: number;
        likedByMe: boolean;
        readingTimeMinutes: number;
        coverImageUrl: string;

        author: {
            id: number;
            fullName: string;
            bio: string | null;
            profileImageUrl: string | null;
        };

        category: {
            id: number;
            name: string;
        };

        tags: Array<{
            id: number;
            name: string;
        }>;

        createdAt: string;
        updatedAt: string;
    };
}

export interface ArticleDetailTag {
    id: number;
    name: string;
}

export interface ArticleDetailAuthor {
    id: number;
    fullName: string;
    bio: string | null;
    profileImageUrl: string | null;
}

export interface ArticleDetail {
    id: number;
    title: string;
    summary: string;
    content: string;
    viewCount: number;
    likeCount: number;
    commentCount: number;
    likedByMe: boolean;
    readingTimeMinutes: number;
    coverImageUrl: string;
    author: ArticleDetailAuthor;
    category: {
        id: number;
        name: string;
    };
    tags: ArticleDetailTag[];
    publishedAt: string;
    createdAt: string;
    updatedAt: string;
}

export async function getArticleById(articleId: number): Promise<ArticleDetail> {
    const normalizedArticleId = Math.trunc(articleId);

    if (!Number.isInteger(normalizedArticleId) || normalizedArticleId <= 0) {
        throw new Error('Artigo inválido');
    }

    const response = await apiRequest<ArticleDetailResponse>(`/articles/${normalizedArticleId}`);

    const article = response.article;

    return {
        id: article.id,
        title: article.title,
        summary: article.summary,
        content: article.content,
        viewCount: article.viewCount,
        likeCount: article.likeCount,
        commentCount: article.commentCount,
        likedByMe: article.likedByMe,
        readingTimeMinutes: article.readingTimeMinutes,
        coverImageUrl: article.coverImageUrl,

        author: {
            id: article.author.id,
            fullName: article.author.fullName,
            bio: article.author.bio,
            profileImageUrl: article.author.profileImageUrl,
        },

        category: {
            id: article.category.id,
            name: article.category.name,
        },

        tags: article.tags.map((tag): ArticleDetailTag => ({
            id: tag.id,
            name: tag.name,
        })),

        publishedAt: formatArticleDate(article.createdAt),

        createdAt: article.createdAt,
        updatedAt: article.updatedAt,
    };
}

interface ArticleCommentResponse {
    id: number;
    content: string;

    user: {
        id: number;
        fullName: string;
        profileImageUrl: string | null;
    };

    likeCount: number;
    likedByMe: boolean;
    createdAt: string;
    updatedAt: string;
}

interface ArticleCommentsResponse {
    comments: ArticleCommentResponse[];
}

export interface ArticleComment {
    id: number;
    content: string;

    user: {
        id: number;
        fullName: string;
        profileImageUrl: string | null;
    };

    likeCount: number;
    likedByMe: boolean;
    publishedAt: string;
    createdAt: string;
    updatedAt: string;
}

export async function getArticleComments(articleId: number): Promise<ArticleComment[]> {
    const normalizedArticleId = Math.trunc(articleId);

    if (!Number.isInteger(normalizedArticleId) || normalizedArticleId <= 0) {
        throw new Error('Artigo inválido');
    }

    const response = await apiRequest<ArticleCommentsResponse>(
        `/articles/${normalizedArticleId}/comments`,
    );

    return response.comments.map(mapArticleComment);
}

interface CreateArticleCommentResponse {
    comment: ArticleCommentResponse;
}

function mapArticleComment(comment: ArticleCommentResponse): ArticleComment {
    return {
        id: comment.id,
        content: comment.content,

        user: {
            id: comment.user.id,
            fullName: comment.user.fullName,
            profileImageUrl: comment.user.profileImageUrl,
        },

        likeCount: comment.likeCount,
        likedByMe: comment.likedByMe,

        publishedAt: formatArticleDate(comment.createdAt),

        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
    };
}

export async function createArticleComment(
    articleId: number,
    content: string,
): Promise<ArticleComment> {
    const normalizedArticleId = Math.trunc(articleId);

    const normalizedContent = content.trim();

    if (!Number.isInteger(normalizedArticleId) || normalizedArticleId <= 0) {
        throw new Error('Artigo inválido');
    }

    if (!normalizedContent) {
        throw new Error('Escreva um comentário antes de publicar.');
    }

    const response = await apiRequest<CreateArticleCommentResponse>(
        `/articles/${normalizedArticleId}/comments`,
        {
            method: 'POST',
            body: JSON.stringify({
                content: normalizedContent,
            }),
        },
    );

    return mapArticleComment(response.comment);
}

function validateCommentId(commentId: number): number {
    const normalizedCommentId = Math.trunc(commentId);

    if (!Number.isInteger(normalizedCommentId) || normalizedCommentId <= 0) {
        throw new Error('Comentário inválido');
    }

    return normalizedCommentId;
}

export async function likeArticleComment(commentId: number): Promise<void> {
    const normalizedCommentId = validateCommentId(commentId);

    await apiRequest<unknown>(`/articles/comments/${normalizedCommentId}/likes`, {
        method: 'POST',
    });
}

export async function unlikeArticleComment(commentId: number): Promise<void> {
    const normalizedCommentId = validateCommentId(commentId);

    await apiRequest<unknown>(`/articles/comments/${normalizedCommentId}/likes`, {
        method: 'DELETE',
    });
}
