import type { Metadata } from "next"
import { AuthShell } from "@/components/ee/auth-shell"
import { ForgotPasswordForm } from "@/components/ee/forgot-password-form"

export const metadata: Metadata = {
  title: "Forgot Password | EthioEstate",
  description: "Request a secure password reset link for your EthioEstate account.",
}

export default function ForgotPasswordPage() {
  return (
    <AuthShell>
      <ForgotPasswordForm />
    </AuthShell>
  )
}
