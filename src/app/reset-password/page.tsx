import type { Metadata } from "next"
import { AuthShell } from "@/components/ee/auth-shell"
import { ResetPasswordForm } from "@/components/ee/reset-password-form"

export const metadata: Metadata = {
  title: "Reset Password | EthioEstate",
  description: "Choose a new password for your EthioEstate account.",
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const params = await searchParams
  return (
    <AuthShell>
      <ResetPasswordForm token={typeof params.token === "string" ? params.token : ""} />
    </AuthShell>
  )
}
