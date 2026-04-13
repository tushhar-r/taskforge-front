import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useForm } from '@/hooks/useForm';
import { validators } from '@/utils';
import { ROUTES } from '@/constants';
import { Button, Input, ErrorMessage } from '@/components/ui';
import { ApiClientError } from '@/services/apiClient';

const VALIDATION = {
  email:    validators.email,
  password: validators.required('Password'),
};

export function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? ROUTES.DASHBOARD;

  const { values, errors, touched, handleChange, handleBlur, validate } = useForm(
    { email: '', password: '' },
    VALIDATION
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    if (!validate()) return;

    setIsLoading(true);
    try {
      await login({ email: values.email, password: values.password });
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(
        err instanceof ApiClientError ? err.message : 'Something went wrong. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-100 font-display tracking-tight">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-slate-500 font-body">
          Sign in to your Taskforge workspace
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <ErrorMessage message={serverError} />

        <Input
          name="email"
          type="email"
          label="Email"
          placeholder="you@company.com"
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched.email ? errors.email : undefined}
          leftIcon={
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path d="M1 3.5A1.5 1.5 0 012.5 2h10A1.5 1.5 0 0114 3.5v8a1.5 1.5 0 01-1.5 1.5h-10A1.5 1.5 0 011 11.5v-8z" stroke="currentColor" strokeWidth="1.2" />
              <path d="M1 4l5.5 4.5a1.5 1.5 0 001.8 0L14 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          }
        />

        <Input
          name="password"
          type="password"
          label="Password"
          placeholder="••••••••"
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched.password ? errors.password : undefined}
          leftIcon={
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <rect x="2" y="6" width="11" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
              <path d="M5 6V4.5a2.5 2.5 0 015 0V6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          }
        />

        <Button type="submit" fullWidth isLoading={isLoading} size="lg" className="mt-2">
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500 font-body">
        Don't have an account?{' '}
        <Link
          to={ROUTES.REGISTER}
          className="font-medium text-forge-400 hover:text-forge-300 transition-colors"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
