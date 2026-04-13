import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useForm } from '@/hooks/useForm';
import { validators } from '@/utils';
import { ROUTES } from '@/constants';
import { Button, Input, ErrorMessage } from '@/components/ui';
import { ApiClientError } from '@/services/apiClient';

const VALIDATION = {
  name:     validators.required('Name'),
  email:    validators.email,
  password: validators.minLength(8),
};

export function RegisterForm() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { values, errors, touched, handleChange, handleBlur, validate } = useForm(
    { name: '', email: '', password: '' },
    VALIDATION
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    if (!validate()) return;

    setIsLoading(true);
    try {
      await register({ name: values.name, email: values.email, password: values.password });
      navigate(ROUTES.DASHBOARD, { replace: true });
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
          Create account
        </h1>
        <p className="mt-1.5 text-sm text-slate-500 font-body">
          Start managing tasks with your team
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <ErrorMessage message={serverError} />

        <Input
          name="name"
          type="text"
          label="Full name"
          placeholder="Ada Lovelace"
          autoComplete="name"
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched.name ? errors.name : undefined}
        />

        <Input
          name="email"
          type="email"
          label="Work email"
          placeholder="you@company.com"
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched.email ? errors.email : undefined}
        />

        <Input
          name="password"
          type="password"
          label="Password"
          placeholder="Min. 8 characters"
          autoComplete="new-password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched.password ? errors.password : undefined}
          hint="Use at least 8 characters"
        />

        <Button type="submit" fullWidth isLoading={isLoading} size="lg" className="mt-2">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500 font-body">
        Already have an account?{' '}
        <Link
          to={ROUTES.LOGIN}
          className="font-medium text-forge-400 hover:text-forge-300 transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
