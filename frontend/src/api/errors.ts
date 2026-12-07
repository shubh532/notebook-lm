import { isAxiosError } from 'axios'

type ProblemDetail = {
  detail?: string
  errors?: Record<string, string>
}

export class ApiError extends Error {
  status?: number
  fieldErrors: Record<string, string>

  constructor(message: string, status?: number, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  if (isAxiosError<ProblemDetail>(error)) {
    if (!error.response) {
      return new ApiError('Cannot reach the server. Check your connection and try again.')
    }
    const { status, data } = error.response
    return new ApiError(
      data?.detail ?? 'Something went wrong. Please try again.',
      status,
      data?.errors ?? {},
    )
  }

  return new ApiError('Something went wrong. Please try again.')
}
