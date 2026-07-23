import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';

import { useAuth } from '../contexts/useAuth';
import { updateProfile, type AuthUser } from '../services/auth.service';
import { getUserProfileImageUrl } from '../utils/profile-image';

import './SettingsPage.css';

interface SettingsFormProps {
    user: AuthUser;
    refreshUser: () => Promise<void>;
}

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

function UserIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="19"
            height="19"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21C4 16.6 7.6 13 12 13C16.4 13 20 16.6 20 21" />
        </svg>
    );
}

function MailIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            width="19"
            height="19"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <rect x="3" y="5" width="18" height="14" rx="1" />
            <path d="M3 7L12 13L21 7" />
        </svg>
    );
}

function UploadIcon() {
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
            <path d="M12 16V4" />
            <path d="M7 9L12 4L17 9" />
            <path d="M4 16V20H20V16" />
        </svg>
    );
}

function getInitials(fullName: string): string {
    return fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

function formatMemberDate(date: string): string {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return 'Data não informada';
    }

    return new Intl.DateTimeFormat('pt-BR').format(parsedDate);
}

function SettingsForm({ user, refreshUser }: SettingsFormProps) {
    const objectUrlRef = useRef<string | null>(null);

    const [fullName, setFullName] = useState(user.fullName);

    const [bio, setBio] = useState(user.bio ?? '');

    const [selectedImage, setSelectedImage] = useState<File | null>(null);

    const [previewUrl, setPreviewUrl] = useState<string | null>(getUserProfileImageUrl(user));

    const [hasPreviewError, setHasPreviewError] = useState(false);

    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        return () => {
            if (objectUrlRef.current) {
                URL.revokeObjectURL(objectUrlRef.current);
            }
        };
    }, []);

    function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0] ?? null;

        if (!file) {
            return;
        }

        if (!file.type.startsWith('image/')) {
            setErrorMessage('Selecione um arquivo de imagem válido.');

            event.target.value = '';
            return;
        }

        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
        }

        const objectUrl = URL.createObjectURL(file);

        objectUrlRef.current = objectUrl;

        setSelectedImage(file);
        setPreviewUrl(objectUrl);
        setHasPreviewError(false);
        setErrorMessage(null);
        setSuccessMessage(null);
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const normalizedFullName = fullName.trim();

        const normalizedBio = bio.trim();

        if (!normalizedFullName) {
            setErrorMessage('Informe seu nome completo.');
            return;
        }

        if (normalizedBio.length > 500) {
            setErrorMessage('A bio deve possuir no máximo 500 caracteres.');
            return;
        }

        setIsSubmitting(true);
        setErrorMessage(null);
        setSuccessMessage(null);

        try {
            const updatedUser = await updateProfile({
                fullName: normalizedFullName,
                bio: normalizedBio,
                profileImage: selectedImage,
            });

            await refreshUser();

            if (objectUrlRef.current) {
                URL.revokeObjectURL(objectUrlRef.current);
                objectUrlRef.current = null;
            }

            setSelectedImage(null);

            setPreviewUrl(getUserProfileImageUrl(updatedUser, Date.now()));

            setHasPreviewError(false);

            setSuccessMessage(
                'Perfil atualizado com sucesso.',
            );
        } catch (error) {
            setErrorMessage(
                error instanceof Error ? error.message : 'Não foi possível atualizar o perfil.',
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="settings-page">
            <div className="settings-page__container">
                <Link to="/dashboard" className="settings-page__back">
                    <ArrowLeftIcon />
                    Voltar ao Dashboard
                </Link>

                <div className="settings-page__divider" />

                <header className="settings-page__header">
                    <h1>Configurações do Perfil</h1>

                    <p>Gerencie suas informações pessoais</p>
                </header>

                <form
                    className="settings-form"
                    encType="multipart/form-data"
                    onSubmit={(event) => {
                        void handleSubmit(event);
                    }}
                    noValidate
                >
                    <div className="settings-form__image-section">
                        <div className="settings-form__avatar">
                            {previewUrl && !hasPreviewError ? (
                                <img
                                    src={previewUrl}
                                    alt={`Foto de ${user.fullName}`}
                                    onError={() => {
                                        setHasPreviewError(true);
                                    }}
                                />
                            ) : (
                                <span aria-hidden="true">{getInitials(fullName)}</span>
                            )}
                        </div>

                        <div className="settings-form__upload">
                            <span className="settings-form__upload-title">Foto de Perfil</span>

                            <input
                                id="profileImage"
                                name="profileImage"
                                type="file"
                                accept="image/*"
                                disabled={isSubmitting}
                                onChange={handleImageChange}
                            />

                            <label htmlFor="profileImage">
                                <UploadIcon />
                                Selecionar arquivo
                            </label>

                            <small>
                                {selectedImage
                                    ? selectedImage.name
                                    : 'Selecione uma imagem para alterar sua foto'}
                            </small>
                        </div>
                    </div>

                    <div className="settings-form__fields">
                        <div className="settings-form__field">
                            <label htmlFor="fullName">
                                <UserIcon />

                                <span>Nome Completo</span>
                            </label>

                            <input
                                id="fullName"
                                name="fullName"
                                type="text"
                                autoComplete="name"
                                value={fullName}
                                disabled={isSubmitting}
                                onChange={(event) => {
                                    setFullName(event.target.value);

                                    setSuccessMessage(null);
                                }}
                            />
                        </div>
                        <div className="settings-form__field">
                            <label htmlFor="email">
                                <MailIcon />

                                <span>Email</span>
                            </label>

                            <input
                                id="email"
                                name="email"
                                type="email"
                                value={user.email}
                                readOnly
                            />
                        </div>

                        <div className="settings-form__field settings-form__field--bio">
                            <label htmlFor="bio">Bio</label>

                            <textarea
                                id="bio"
                                name="bio"
                                maxLength={500}
                                value={bio}
                                disabled={isSubmitting}
                                onChange={(event) => {
                                    setBio(event.target.value);

                                    setSuccessMessage(null);
                                }}
                            />

                            <span className="settings-form__counter">
                                {bio.length}/500 caracteres
                            </span>
                        </div>
                    </div>

                    {errorMessage && (
                        <p
                            className="settings-form__message settings-form__message--error"
                            role="alert"
                        >
                            {errorMessage}
                        </p>
                    )}

                    {successMessage && (
                        <p
                            className="settings-form__message settings-form__message--success"
                            role="status"
                        >
                            {successMessage}
                        </p>
                    )}

                    <section className="settings-form__account">
                        <h2>Informações da conta</h2>

                        <div className="settings-form__account-grid">
                            <div>
                                <span>Membro desde</span>

                                <strong>{formatMemberDate(user.createdAt)}</strong>
                            </div>
                        </div>
                    </section>

                    <button type="submit" className="settings-form__submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Salvando...' : 'Salvar Alterações'}
                    </button>
                </form>
            </div>
        </main>
    );
}

export function SettingsPage() {
    const { user, isAuthenticated, isInitializing, refreshUser } = useAuth();

    if (isInitializing) {
        return (
            <main className="settings-page">
                <div className="settings-page__feedback">Carregando configurações...</div>
            </main>
        );
    }

    if (!isAuthenticated || !user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{
                    from: '/settings',
                }}
            />
        );
    }

    return <SettingsForm key={user.id} user={user} refreshUser={refreshUser} />;
}
