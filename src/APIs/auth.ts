type Session = { email: string }

export async function getSession(): Promise<Session | null> {
  const response = await fetch('/api/session')
  if (response.status === 401) return null
  if (!response.ok) throw new Error('Não foi possível verificar a sessão.')
  return response.json()
}

export async function signIn(email: string, password: string): Promise<Session> {
  const response = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'Não foi possível entrar.')
  return result
}

export async function signOut(): Promise<void> {
  const response = await fetch('/api/logout', { method: 'POST' })
  if (!response.ok) throw new Error('Não foi possível encerrar a sessão.')
}
