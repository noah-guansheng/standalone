export const INDEXABLE_COUNTRY_CODE = "dk"

export function isIndexableCountry(code?: string | null): boolean {
  return (code ?? "").toLowerCase() === INDEXABLE_COUNTRY_CODE
}
