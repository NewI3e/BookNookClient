import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/AuthCard"
import { RegisterForm } from "@/components/auth/RegisterForm"

export const metadata: Metadata = {
  title: "BookNook | Register",
  description: "Create your reader profile to start sharing and borrowing books.",
}

export default function RegisterPage() {
  return (
    <AuthCard
      badge="Neighborhood Readers"
      quote="Today a reader, tomorrow a leader."
      quoteSubtitle="Create your free library card to add books and borrow from neighbors."
      eyebrow="New membership"
      title="Join BookNook"
      subtitle="Create your reader profile to start sharing and borrowing books."
    >
      <RegisterForm />
    </AuthCard>
  )
}
