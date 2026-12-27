import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/AuthCard"
import { LoginForm } from "@/components/auth/LoginForm"

export const metadata: Metadata = {
  title: "BookNook | Login",
  description: "Sign in to borrow books, add titles, and manage your shelf.",
}

export default function LoginPage() {
  return (
    <AuthCard
      badge="Community Library"
      quote="A room without books is like a body without a soul."
      quoteSubtitle="Share your favorite titles and borrow stories from readers nearby."
      eyebrow="Welcome back"
      title="Login to BookNook"
      subtitle="Sign in to borrow books, add titles, and manage your shelf."
    >
      <LoginForm />
    </AuthCard>
  )
}
