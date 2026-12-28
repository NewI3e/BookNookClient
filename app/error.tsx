"use client"

import * as React from "react"
import Link from "next/link"
import { AlertTriangle, RotateCcw } from "lucide-react"

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  React.useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <section className="flex min-h-[calc(100vh-14rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle className="h-6 w-6" />
        </span>

        <span className="mt-4 inline-block rounded-full bg-destructive/10 px-3 py-0.5 text-[11px] font-semibold text-destructive">
          Error 500
        </span>

        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-foreground">
          Something Went Wrong
        </h1>

        <p className="mx-auto mt-2.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          We hit an unexpected snag on the library server. Please try again or
          return to the main shelf.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 rounded-full bg-[#0B4635] px-6 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#09392b]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Try Again
          </button>

          <Link
            href="/"
            className="inline-flex items-center rounded-full border border-border bg-card px-6 py-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  )
}
