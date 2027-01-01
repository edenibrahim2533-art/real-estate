import type { Metadata } from "next"
import { AuthShell } from "@/components/ee/auth-shell"
import { LoginFlow } from "@/components/ee/login-flow"

export const metadata: Metadata = {
  title: "Sign in | EthioEstate",
  description: "Sign in to EthioEstate to search verified homes, see prices, tours and saved properties.",
}

export default function LoginPage() {
  return (
    <AuthShell>
      <LoginFlow />
    </AuthShell>
  )
}
