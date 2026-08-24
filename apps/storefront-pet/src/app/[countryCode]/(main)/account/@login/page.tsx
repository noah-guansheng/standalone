import { BRAND_NAME } from "@lib/brand"
import { getT } from "@lib/i18n/server"
import { Metadata } from "next"

import LoginTemplate from "@modules/account/templates/login-template"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()

  return {
    title: t("account.loginPage.metaTitle"),
    description: t("account.loginPage.metaDescription", { brand: BRAND_NAME }),
  }
}

export default function Login() {
  return <LoginTemplate />
}
