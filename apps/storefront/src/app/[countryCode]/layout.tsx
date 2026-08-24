import { getLocaleForCountry } from "@lib/i18n/locales"
import { I18nProvider } from "@lib/i18n/provider"

/**
 * Wraps every market route in the i18n provider. Client components below
 * either group can resolve `t()` via useT() without prop drilling.
 */
export default async function CountryCodeLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await params

  return (
    <I18nProvider locale={getLocaleForCountry(countryCode)}>
      {children}
    </I18nProvider>
  )
}
