export function getErrorMessage(error, fallback = 'Something went wrong.') {
  const message =
    error && typeof error === 'object' && typeof error.message === 'string'
      ? error.message
      : error instanceof Error
        ? error.message
        : fallback

  if (error && typeof error === 'object' && error.code === '42501') {
    return `Supabase denied this operation because of a Row Level Security policy: ${message}`
  }

  return message || fallback
}
