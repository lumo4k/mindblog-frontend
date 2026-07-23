import {
    useEffect,
    useState,
    type FormEvent,
} from 'react';
import {
    Link,
    useNavigate,
} from 'react-router-dom';

import { useAuth } from '../contexts/useAuth';

import './AuthPage.css';

export function RegisterPage() {
    const navigate = useNavigate();

    const {
        isAuthenticated,
        isInitializing,
        signUp,
    } = useAuth();

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] =
        useState('');
    const [confirmPassword, setConfirmPassword] =
        useState('');

    const [errorMessage, setErrorMessage] =
        useState<string | null>(null);

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    useEffect(() => {
        if (
            !isInitializing &&
            isAuthenticated
        ) {
            navigate('/dashboard', {
                replace: true,
            });
        }
    }, [
        isAuthenticated,
        isInitializing,
        navigate,
    ]);

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        const normalizedFullName =
            fullName.trim();

        const normalizedEmail =
            email.trim().toLowerCase();

        if (!normalizedFullName) {
            setErrorMessage(
                'Informe seu nome completo.',
            );
            return;
        }

        if (!normalizedEmail) {
            setErrorMessage(
                'Informe seu e-mail.',
            );
            return;
        }

        if (!password) {
            setErrorMessage(
                'Informe sua senha.',
            );
            return;
        }

        if (!confirmPassword) {
            setErrorMessage(
                'Confirme sua senha.',
            );
            return;
        }

        if (password !== confirmPassword) {
            setErrorMessage(
                'As senhas não coincidem.',
            );
            return;
        }

        setIsSubmitting(true);
        setErrorMessage(null);

        try {
            await signUp({
                fullName: normalizedFullName,
                email: normalizedEmail,
                password,
                confirmPassword,
            });

            navigate('/login', {
                replace: true,
            });
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : 'Não foi possível criar sua conta.',
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-page__content">
                <Link
                    to="/"
                    className="auth-page__logo"
                    aria-label="TechBlog - Página inicial"
                >
                    <span>&lt;</span>
                    <strong>M</strong>
                    <span>/&gt;</span>
                </Link>

                <header className="auth-page__header">
                    <h1>Criar sua conta</h1>

                    <p>
                        Cadastre-se para publicar e
                        gerenciar seus artigos
                    </p>
                </header>

                <form
                    className="auth-form"
                    onSubmit={(event) => {
                        void handleSubmit(event);
                    }}
                    noValidate
                >
                    <div className="auth-form__field">
                        <label htmlFor="fullName">
                            Nome Completo
                        </label>

                        <input
                            id="fullName"
                            name="fullName"
                            type="text"
                            autoComplete="name"
                            placeholder="John Doe"
                            value={fullName}
                            disabled={isSubmitting}
                            onChange={(event) => {
                                setFullName(
                                    event.target.value,
                                );
                            }}
                        />
                    </div>

                    <div className="auth-form__field">
                        <label htmlFor="email">
                            Email
                        </label>

                        <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            placeholder="exemplo@email.com"
                            value={email}
                            disabled={isSubmitting}
                            onChange={(event) => {
                                setEmail(
                                    event.target.value,
                                );
                            }}
                        />
                    </div>

                    <div className="auth-form__field">
                        <label htmlFor="password">
                            Senha
                        </label>

                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            placeholder="********"
                            value={password}
                            disabled={isSubmitting}
                            onChange={(event) => {
                                setPassword(
                                    event.target.value,
                                );
                            }}
                        />
                    </div>

                    <div className="auth-form__field">
                        <label htmlFor="confirmPassword">
                            Confirmar senha
                        </label>

                        <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            autoComplete="new-password"
                            placeholder="********"
                            value={confirmPassword}
                            disabled={isSubmitting}
                            onChange={(event) => {
                                setConfirmPassword(
                                    event.target.value,
                                );
                            }}
                        />
                    </div>

                    {errorMessage && (
                        <p
                            className="auth-form__message auth-form__message--error"
                            role="alert"
                        >
                            {errorMessage}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="auth-form__submit"
                        disabled={
                            isSubmitting ||
                            isInitializing
                        }
                    >
                        <svg
                            viewBox="0 0 24 24"
                            width="16"
                            height="16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M16 21V19C16 16.8 14.2 15 12 15H6C3.8 15 2 16.8 2 19V21" />
                            <circle
                                cx="9"
                                cy="7"
                                r="4"
                            />
                            <path d="M19 8V14" />
                            <path d="M22 11H16" />
                        </svg>

                        {isSubmitting
                            ? 'Criando conta...'
                            : 'Criar conta'}
                    </button>

                    <div className="auth-form__divider" />

                    <p className="auth-form__alternative">
                        Já tem uma conta?{' '}
                        <Link to="/login">
                            Fazer login
                        </Link>
                    </p>
                </form>
            </section>
        </main>
    );
}