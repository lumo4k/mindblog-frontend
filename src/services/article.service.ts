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
