import { apiRequest } from '../api';

export interface ArticleFormCategory {
    id: number;
    name: string;
}

export interface ArticleFormTag {
    id: number;
    name: string;
}

export interface EditableArticle {
    id: number;
    title: string;
    summary: string;
    content: string;
    coverImageUrl: string | null;
    category: ArticleFormCategory;
    tags: ArticleFormTag[];
}

export interface SaveArticleInput {
    title: string;
    summary: string;
    content: string;
    categoryId: number;
    tags: string[];
    coverImage?: File | null;
}

interface EditableArticleResponse {
    article: EditableArticle;
}

interface SavedArticleResponse {
    article: {
        id: number;
    };
}

function normalizeArticleId(articleId: number): number {
    const normalizedArticleId = Math.trunc(articleId);

    if (!Number.isInteger(normalizedArticleId) || normalizedArticleId <= 0) {
        throw new Error('Artigo inválido');
    }

    return normalizedArticleId;
}

function normalizeTags(tags: string[]): string[] {
    return Array.from(new Set(tags.map((tag) => tag.trim()).filter(Boolean)));
}

function buildArticleFormData(input: SaveArticleInput): FormData {
    const formData = new FormData();

    formData.append('title', input.title.trim());

    formData.append('summary', input.summary.trim());

    formData.append('content', input.content.trim());

    formData.append('categoryId', String(input.categoryId));

    formData.append('tags', JSON.stringify(normalizeTags(input.tags)));

    if (input.coverImage) {
        formData.append('coverImage', input.coverImage);
    }

    return formData;
}

export async function getArticleForEdit(articleId: number): Promise<EditableArticle> {
    const normalizedArticleId = normalizeArticleId(articleId);

    const response = await apiRequest<EditableArticleResponse>(
        `/articles/${normalizedArticleId}/edit`,
    );

    return response.article;
}

export async function createArticle(input: SaveArticleInput): Promise<number> {
    const formData = buildArticleFormData(input);

    const response = await apiRequest<SavedArticleResponse>('/articles', {
        method: 'POST',
        body: formData,
    });

    return response.article.id;
}

export async function updateArticle(articleId: number, input: SaveArticleInput): Promise<number> {
    const normalizedArticleId = normalizeArticleId(articleId);

    const formData = buildArticleFormData(input);

    await apiRequest<SavedArticleResponse>(`/articles/${normalizedArticleId}`, {
        method: 'PATCH',
        body: formData,
    });

    return normalizedArticleId;
}

interface ArticleCategoriesResponse {
    categories: ArticleFormCategory[];
}

export async function getArticleCategories(): Promise<ArticleFormCategory[]> {
    const response = await apiRequest<ArticleCategoriesResponse>('/categories');

    return response.categories;
}
