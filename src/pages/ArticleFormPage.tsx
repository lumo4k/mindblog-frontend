import {
    useEffect,
    useState,
    type ChangeEvent,
    type KeyboardEvent,
    type SyntheticEvent,
} from 'react';

import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';

import { useAuth } from '../contexts/useAuth';

import {
    createArticle,
    getArticleCategories,
    getArticleForEdit,
    updateArticle,
    type ArticleFormCategory,
    type SaveArticleInput,
} from '../services/article-form.service';

import './ArticleFormPage.css';

const SUMMARY_MAX_LENGTH = 120;
const CONTENT_MAX_LENGTH = 8000;

function BackIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M19 12H5" />
            <path d="M12 19L5 12L12 5" />
        </svg>
    );
}

function calculateWordCount(content: string): number {
    const normalizedContent = content.trim();

    if (!normalizedContent) {
        return 0;
    }

    return normalizedContent.split(/\s+/).filter(Boolean).length;
}

function calculateReadingTime(wordCount: number): number {
    if (wordCount === 0) {
        return 0;
    }

    return Math.max(1, Math.ceil(wordCount / 200));
}

function getCoverFileName(coverImage: File | null, existingCoverImageUrl: string | null): string {
    if (coverImage) {
        return coverImage.name;
    }

    if (!existingCoverImageUrl) {
        return 'Nenhum arquivo selecionado';
    }

    const pathWithoutQuery = existingCoverImageUrl.split('?')[0];

    const segments = pathWithoutQuery.split('/');

    return segments.at(-1) || 'Imagem de capa atual';
}

export function ArticleFormPage() {
    const navigate = useNavigate();

    const { articleId } = useParams<{
        articleId?: string;
    }>();

    const { isAuthenticated, isInitializing } = useAuth();

    const isEditing = articleId !== undefined;

    const normalizedArticleId = articleId !== undefined ? Number(articleId) : null;

    const hasInvalidArticleId =
        isEditing &&
        (normalizedArticleId === null ||
            !Number.isInteger(normalizedArticleId) ||
            normalizedArticleId <= 0);

    const [categories, setCategories] = useState<ArticleFormCategory[]>([]);

    const [title, setTitle] = useState('');

    const [summary, setSummary] = useState('');

    const [categoryId, setCategoryId] = useState('');

    const [content, setContent] = useState('');

    const [tags, setTags] = useState<string[]>([]);

    const [tagInput, setTagInput] = useState('');

    const [coverImage, setCoverImage] = useState<File | null>(null);

    const [existingCoverImageUrl, setExistingCoverImageUrl] = useState<string | null>(null);

    const [isLoading, setIsLoading] = useState(true);

    const [isSubmitting, setIsSubmitting] = useState(false);

    const [initializationErrorMessage, setInitializationErrorMessage] = useState<string | null>(
        null,
    );

    const [submitErrorMessage, setSubmitErrorMessage] = useState<string | null>(null);

    const wordCount = calculateWordCount(content);

    const readingTimeMinutes = calculateReadingTime(wordCount);

    const coverFileName = getCoverFileName(coverImage, existingCoverImageUrl);

    useEffect(() => {
        if (isInitializing || !isAuthenticated || hasInvalidArticleId) {
            return;
        }

        let isCancelled = false;

        async function initializePage() {
            try {
                const [availableCategories, editableArticle] = await Promise.all([
                    getArticleCategories(),

                    isEditing && normalizedArticleId !== null
                        ? getArticleForEdit(normalizedArticleId)
                        : Promise.resolve(null),
                ]);

                if (isCancelled) {
                    return;
                }

                setCategories(availableCategories);

                if (editableArticle) {
                    setTitle(editableArticle.title);

                    setSummary(editableArticle.summary);

                    setContent(editableArticle.content);

                    setCategoryId(String(editableArticle.category.id));

                    setTags(editableArticle.tags.map((tag) => tag.name));

                    setExistingCoverImageUrl(editableArticle.coverImageUrl);
                } else if (availableCategories.length === 1) {
                    setCategoryId(String(availableCategories[0].id));
                }
            } catch (error) {
                if (isCancelled) {
                    return;
                }

                setInitializationErrorMessage(
                    error instanceof Error
                        ? error.message
                        : 'Não foi possível carregar o formulário.',
                );
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        }

        void initializePage();

        return () => {
            isCancelled = true;
        };
    }, [hasInvalidArticleId, isAuthenticated, isEditing, isInitializing, normalizedArticleId]);

    function addTag() {
        const normalizedTag = tagInput.trim();

        if (!normalizedTag) {
            return;
        }

        const tagAlreadyExists = tags.some(
            (tag) => tag.toLocaleLowerCase('pt-BR') === normalizedTag.toLocaleLowerCase('pt-BR'),
        );

        if (tagAlreadyExists) {
            setTagInput('');
            return;
        }

        setTags((currentTags) => [...currentTags, normalizedTag]);

        setTagInput('');
    }

    function removeTag(tagToRemove: string) {
        setTags((currentTags) => currentTags.filter((tag) => tag !== tagToRemove));
    }

    function handleTagKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key !== 'Enter' && event.key !== ',') {
            return;
        }

        event.preventDefault();
        addTag();
    }

    function handleCoverImageChange(event: ChangeEvent<HTMLInputElement>) {
        const selectedFile = event.currentTarget.files?.[0];

        setCoverImage(selectedFile ?? null);
    }

    function validateForm(): string | null {
        if (!title.trim()) {
            return 'Informe o título do artigo.';
        }

        if (!summary.trim()) {
            return 'Informe o resumo do artigo.';
        }

        if (summary.trim().length > SUMMARY_MAX_LENGTH) {
            return `O resumo pode ter no máximo ${SUMMARY_MAX_LENGTH} caracteres.`;
        }

        const parsedCategoryId = Number(categoryId);

        if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
            return 'Selecione uma categoria.';
        }

        if (!isEditing && !coverImage) {
            return 'Selecione uma imagem de capa.';
        }

        if (!content.trim()) {
            return 'Informe o conteúdo do artigo.';
        }

        if (content.trim().length > CONTENT_MAX_LENGTH) {
            return `O conteúdo pode ter no máximo ${CONTENT_MAX_LENGTH} caracteres.`;
        }

        return null;
    }

    async function handleSubmit(event: SyntheticEvent<HTMLFormElement, SubmitEvent>) {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        const validationError = validateForm();

        if (validationError) {
            setSubmitErrorMessage(validationError);

            return;
        }

        setIsSubmitting(true);
        setSubmitErrorMessage(null);

        const input: SaveArticleInput = {
            title,
            summary,
            content,
            categoryId: Number(categoryId),
            tags,
            coverImage,
        };

        try {
            let savedArticleId: number;

            if (isEditing && normalizedArticleId !== null) {
                savedArticleId = await updateArticle(normalizedArticleId, input);
            } else {
                savedArticleId = await createArticle(input);
            }

            navigate(`/articles/${savedArticleId}`, {
                replace: true,
            });
        } catch (error) {
            setSubmitErrorMessage(
                error instanceof Error
                    ? error.message
                    : isEditing
                      ? 'Não foi possível atualizar o artigo.'
                      : 'Não foi possível publicar o artigo.',
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    if (isInitializing) {
        return (
            <main className="article-form-page">
                <div className="article-form-page__feedback">Carregando sua sessão...</div>
            </main>
        );
    }

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{
                    from: isEditing ? `/articles/${articleId}/edit` : '/articles/new',
                }}
            />
        );
    }

    if (hasInvalidArticleId) {
        return (
            <main className="article-form-page">
                <div className="article-form-page__feedback">
                    <p>O artigo informado é inválido.</p>

                    <Link to="/dashboard">Voltar ao Dashboard</Link>
                </div>
            </main>
        );
    }

    if (isLoading) {
        return (
            <main className="article-form-page">
                <div className="article-form-page__feedback">
                    {isEditing ? 'Carregando artigo...' : 'Carregando formulário...'}
                </div>
            </main>
        );
    }

    if (initializationErrorMessage) {
        return (
            <main className="article-form-page">
                <div className="article-form-page__feedback">
                    <p>{initializationErrorMessage}</p>

                    <Link to="/dashboard">Voltar ao Dashboard</Link>
                </div>
            </main>
        );
    }

    return (
        <main className="article-form-page">
            <div className="article-form-page__container">
                <Link to="/dashboard" className="article-form-page__back">
                    <BackIcon />
                    Voltar ao Dashboard
                </Link>

                <header className="article-form-page__header">
                    <h1>{isEditing ? 'Editar Artigo' : 'Criar Novo Artigo'}</h1>

                    <p>
                        {isEditing
                            ? 'Atualize as informações do seu artigo'
                            : 'Compartilhe seu conhecimento com a comunidade'}
                    </p>
                </header>

                <form
                    className="article-form"
                    onSubmit={(event) => {
                        void handleSubmit(event);
                    }}
                >
                    <div className="article-form__body">
                        <div className="article-form__field">
                            <label htmlFor="article-title">
                                Título do Artigo <span>*</span>
                            </label>

                            <input
                                id="article-title"
                                type="text"
                                value={title}
                                disabled={isSubmitting}
                                placeholder="Digite o título do artigo"
                                required
                                onChange={(event) => {
                                    setTitle(event.currentTarget.value);
                                }}
                            />
                        </div>

                        <div className="article-form__field">
                            <label htmlFor="article-summary">
                                Resumo <span>*</span>
                            </label>

                            <textarea
                                id="article-summary"
                                value={summary}
                                maxLength={SUMMARY_MAX_LENGTH}
                                disabled={isSubmitting}
                                placeholder="Escreva um breve resumo do artigo"
                                required
                                onChange={(event) => {
                                    setSummary(event.currentTarget.value);
                                }}
                            />

                            <div className="article-form__counter">
                                {summary.length}/{SUMMARY_MAX_LENGTH} caracteres
                            </div>
                        </div>

                        <div className="article-form__field">
                            <label htmlFor="article-category">
                                Categoria <span>*</span>
                            </label>

                            <select
                                id="article-category"
                                value={categoryId}
                                disabled={isSubmitting}
                                required
                                onChange={(event) => {
                                    setCategoryId(event.currentTarget.value);
                                }}
                            >
                                <option value="">Selecione uma categoria</option>

                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="article-form__field">
    <label htmlFor="article-cover">
        Imagem de Capa <span>*</span>
    </label>

    <div className="article-form__file">
        <input
            id="article-cover"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={isSubmitting}
            required={!isEditing}
            onChange={handleCoverImageChange}
        />

        <label
            htmlFor="article-cover"
            className="article-form__file-button"
        >
            {isEditing
                ? 'Trocar imagem'
                : 'Selecionar arquivo'}
        </label>

        <div className="article-form__file-name">
            {coverFileName}
        </div>
    </div>

    {isEditing &&
        existingCoverImageUrl &&
        !coverImage && (
            <div className="article-form__current-cover">
                <img
                    src={existingCoverImageUrl}
                    alt="Imagem de capa atual"
                />

                <p>
                    Esta é a imagem atual. Ela será
                    mantida caso você não selecione
                    outro arquivo.
                </p>
            </div>
        )}

    {coverImage && (
        <p className="article-form__hint">
            Nova imagem selecionada:{' '}
            <strong>{coverImage.name}</strong>
        </p>
    )}
</div>

                        <div className="article-form__field">
                            <label htmlFor="article-tag">Tags</label>

                            <div className="article-form__tag-input">
                                <input
                                    id="article-tag"
                                    type="text"
                                    value={tagInput}
                                    disabled={isSubmitting}
                                    placeholder="Digite uma tag"
                                    onKeyDown={handleTagKeyDown}
                                    onChange={(event) => {
                                        setTagInput(event.currentTarget.value);
                                    }}
                                />

                                <button
                                    type="button"
                                    disabled={isSubmitting || !tagInput.trim()}
                                    onClick={addTag}
                                >
                                    Adicionar
                                </button>
                            </div>

                            {tags.length > 0 && (
                                <div className="article-form__tags">
                                    {tags.map((tag) => (
                                        <span key={tag} className="article-form__tag">
                                            {tag}

                                            <button
                                                type="button"
                                                aria-label={`Remover tag ${tag}`}
                                                disabled={isSubmitting}
                                                onClick={() => {
                                                    removeTag(tag);
                                                }}
                                            >
                                                ×
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="article-form__field">
                            <label htmlFor="article-content">
                                Conteúdo do Artigo <span>*</span>
                            </label>

                            <textarea
                                id="article-content"
                                className="article-form__content"
                                value={content}
                                maxLength={CONTENT_MAX_LENGTH}
                                disabled={isSubmitting}
                                placeholder="Escreva o conteúdo em Markdown..."
                                required
                                onChange={(event) => {
                                    setContent(event.currentTarget.value);
                                }}
                            />

                            <div className="article-form__content-metrics">
                                <span>
                                    {content.length}/{CONTENT_MAX_LENGTH} caracteres
                                </span>

                                <span aria-hidden="true">•</span>

                                <span>
                                    {wordCount} {wordCount === 1 ? 'palavra' : 'palavras'}
                                </span>

                                <span aria-hidden="true">•</span>

                                <span>
                                    {readingTimeMinutes}{' '}
                                    {readingTimeMinutes === 1 ? 'minuto' : 'minutos'} de leitura
                                </span>
                            </div>
                        </div>
                    </div>

                    {submitErrorMessage && (
                        <div className="article-form__error" role="alert">
                            {submitErrorMessage}
                        </div>
                    )}

                    <div className="article-form__actions">
                        <button
                            type="submit"
                            className="article-form__submit"
                            disabled={isSubmitting}
                        >
                            {isSubmitting
                                ? isEditing
                                    ? 'Salvando...'
                                    : 'Publicando...'
                                : isEditing
                                  ? 'Salvar Alterações'
                                  : 'Publicar Artigo'}
                        </button>

                        <button
                            type="button"
                            className="article-form__cancel"
                            disabled={isSubmitting}
                            onClick={() => {
                                navigate('/dashboard');
                            }}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}
