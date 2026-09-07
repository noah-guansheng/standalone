import { redirect } from "next/navigation"

export default async function CustomerServicePage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  redirect(`/${countryCode}/contact`)
}
