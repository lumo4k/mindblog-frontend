import {
    useEffect,
    useState,
    type FormEvent,
} from 'react';
import {
    Link,
    useLocation,
    useNavigate,
} from 'react-router-dom';

import { useAuth } from '../contexts/useAuth';

import './AuthPage.css';

interface LocationState {
    from?: string;
}

export function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const {
        isAuthenticated,
        isInitializing,
        signIn,
    } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] =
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

        const normalizedEmail =
            email.trim().toLowerCase();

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

        setIsSubmitting(true);
        setErrorMessage(null);

        try {
            await signIn({
                email: normalizedEmail,
                password,
            });

            const state =
                location.state as LocationState | null;

            navigate(
                state?.from ?? '/dashboard',
                {
                    replace: true,
                },
            );
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : 'Não foi possível entrar na plataforma.',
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
                    <h1>Entrar na Plataforma</h1>

                    <p>
                        Acesse sua conta para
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
                        <div className="auth-form__label-row">
                            <label htmlFor="password">
                                Senha
                            </label>

                            <span className="auth-form__forgot">
                                Esqueceu a senha?
                            </span>
                        </div>

                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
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
                            <path d="M10 17L15 12L10 7" />
                            <path d="M15 12H3" />
                            <path d="M14 3H19C20.1 3 21 3.9 21 5V19C21 20.1 20.1 21 19 21H14" />
                        </svg>

                        {isSubmitting
                            ? 'Entrando...'
                            : 'Entrar'}
                    </button>

                    <div className="auth-form__divider" />

                    <p className="auth-form__alternative">
                        Não tem uma conta?{' '}
                        <Link to="/register">
                            Criar conta
                        </Link>
                    </p>
                </form>
            </section>
        </main>
    );
}