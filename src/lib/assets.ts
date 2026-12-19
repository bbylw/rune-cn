const BASE_URL = import.meta.env.BASE_URL || '/'

export function media(file: string): string {
  const base = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`
  return `${base}media/${file}`
}
