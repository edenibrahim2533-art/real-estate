import type { Metadata } from "next"
import { AuthShell } from "@/components/ee/auth-shell"
import { RegisterFlow } from "@/components/ee/register-flow"

export const metadata: Metadata = {
  title: "Create account | EthioEstate",
  description: "Create an EthioEstate account as a buyer, owner, agent or developer.",
}

export default function RegisterPage() {
  return (
    <AuthShell>
      <RegisterFlow />
    </AuthShell>
  )
}
