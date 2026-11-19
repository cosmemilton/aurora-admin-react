export const basePath = import.meta.env.BASE_URL

export function appStorageKey(key: string) {
  return basePath === '/' ? key : `${basePath}${key}`
}
