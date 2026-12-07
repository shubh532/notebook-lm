import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, PasswordField, TextField } from '../components/ui'
import { useAuth } from '../auth/useAuth'
import { toApiError } from '../api/errors'
import { validateEmail, validateName, validateNewPassword } from '../utils/validation'
import type { FieldErrors } from '../utils/validation'
import styles from './AuthPage.module.css'

type Field = 'firstName' | 'lastName' | 'email' | 'password' | 'confirmPassword'

export default function RegisterPage() {
  const { register } = useAuth()
  const [values, setValues] = useState<Record<Field, string>>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState<FieldErrors<Field>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function update(field: Field, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function validate(): FieldErrors<Field> {
    return {
      firstName: validateName(values.firstName, 'First name'),
      lastName: validateName(values.lastName, 'Last name'),
      email: validateEmail(values.email),
      password: validateNewPassword(values.password),
      confirmPassword:
        values.confirmPassword !== values.password ? 'Passwords do not match' : undefined,
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const found = validate()
    setErrors(found)
    if (Object.values(found).some(Boolean)) return

    setSubmitting(true)
    try {
      await register({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        password: values.password,
      })
    } catch (error) {
      const apiError = toApiError(error)
      if (apiError.status === 409) {
        setErrors({ email: 'This email is already registered' })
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
      <h1 className={styles.heading}>Create account</h1>
      <p className={styles.subtitle}>Start organising your sources.</p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {formError && <Alert variant="error">{formError}</Alert>}

        <div className={styles.row}>
          <TextField
            label="First name"
            autoComplete="given-name"
            value={values.firstName}
            onChange={(e) => update('firstName', e.target.value)}
            error={errors.firstName}
          />
          <TextField
            label="Last name"
            autoComplete="family-name"
            value={values.lastName}
            onChange={(e) => update('lastName', e.target.value)}
            error={errors.lastName}
          />
        </div>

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
          autoComplete="new-password"
          hint="12 to 72 characters"
          value={values.password}
          onChange={(e) => update('password', e.target.value)}
          error={errors.password}
        />

        <PasswordField
          label="Confirm password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={(e) => update('confirmPassword', e.target.value)}
          error={errors.confirmPassword}
        />

        <Button type="submit" fullWidth loading={submitting}>
          Create account
        </Button>
      </form>

      <p className={styles.footer}>
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </>
  )
}
