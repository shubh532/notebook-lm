import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, PasswordField, TextField } from '../components/ui'
import { useAuth } from '../auth/useAuth'
import { toApiError } from '../api/errors'
import { validateEmail } from '../utils/validation'
import type { FieldErrors } from '../utils/validation'
import styles from './AuthPage.module.css'

type Field = 'email' | 'password'

const INVALID_CREDENTIALS = 'Invalid email or password'

export default function LoginPage() {
  const { login } = useAuth()
  const [values, setValues] = useState<Record<Field, string>>({ email: '', password: '' })
  const [errors, setErrors] = useState<FieldErrors<Field>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function update(field: Field, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setFormError(null)
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const found: FieldErrors<Field> = {
      email: validateEmail(values.email),
      password: values.password ? undefined : 'Password is required',
    }
    setErrors(found)
    if (Object.values(found).some(Boolean)) return

    setSubmitting(true)
    try {
      await login({ email: values.email.trim(), password: values.password })
    } catch (error) {
      const apiError = toApiError(error)
      if (apiError.status === 401) {
        setFormError(INVALID_CREDENTIALS)
      } else if (apiError.status === 400 && Object.keys(apiError.fieldErrors).length > 0) {
        setErrors(apiError.fieldErrors as FieldErrors<Field>)
      } else {
        setFormError(apiError.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <h1 className={styles.heading}>Welcome back</h1>
      <p className={styles.subtitle}>Sign in to continue to your notebooks.</p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {formError && <Alert variant="error">{formError}</Alert>}

        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(e) => update('email', e.target.value)}
          error={errors.email}
        />

        <PasswordField
          label="Password"
          autoComplete="current-password"
          value={values.password}
          onChange={(e) => update('password', e.target.value)}
          error={errors.password}
        />

        <Button type="submit" fullWidth loading={submitting}>
          Sign in
        </Button>
      </form>

      <p className={styles.footer}>
        New to Notebook-LM? <Link to="/register">Create an account</Link>
      </p>
    </>
  )
}
