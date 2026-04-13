import { useCallback, useState } from 'react';

type ValidationRules<T> = Partial<Record<keyof T, (value: string) => string | undefined>>;
type FormErrors<T> = Partial<Record<keyof T, string>>;

export function useForm<T extends Record<string, string>>(
  initialValues: T,
  validationRules?: ValidationRules<T>
) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<FormErrors<T>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setValues(prev => ({ ...prev, [name]: value }));

      // Clear error on change
      if (errors[name as keyof T]) {
        setErrors(prev => ({ ...prev, [name]: undefined }));
      }
    },
    [errors]
  );

  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setTouched(prev => ({ ...prev, [name]: true }));

      if (validationRules?.[name as keyof T]) {
        const error = validationRules[name as keyof T]!(value);
        setErrors(prev => ({ ...prev, [name]: error }));
      }
    },
    [validationRules]
  );

  const validate = useCallback((): boolean => {
    if (!validationRules) return true;

    const newErrors: FormErrors<T> = {};
    let isValid = true;

    for (const field in validationRules) {
      const rule = validationRules[field as keyof T];
      if (rule) {
        const error = rule(values[field as keyof T] ?? '');
        if (error) {
          newErrors[field as keyof T] = error;
          isValid = false;
        }
      }
    }

    setErrors(newErrors);
    setTouched(
      Object.keys(validationRules).reduce(
        (acc, k) => ({ ...acc, [k]: true }),
        {} as Partial<Record<keyof T, boolean>>
      )
    );

    return isValid;
  }, [values, validationRules]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  const setValue = useCallback((field: keyof T, value: string) => {
    setValues(prev => ({ ...prev, [field]: value }));
  }, []);

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    validate,
    reset,
    setValue,
  };
}
