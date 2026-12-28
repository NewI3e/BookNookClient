import type { Metadata } from "next"
import Link from "next/link"
import { BookOpen, Home } from "lucide-react"

export const metadata: Metadata = {
  title: "BookNook | 404 Not Found",
  description: "We couldn't find the page you were looking for.",
}

export default function NotFoundPage() {
  return (
    <section className="flex min-h-[calc(100vh-14rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF1E6] text-[#A85D24] dark:bg-[#2C2318] dark:text-[#E09254]">
          <BookOpen className="h-6 w-6" />
        </span>

        <span className="mt-4 inline-block rounded-full bg-[#FAF1E6] px-3 py-0.5 text-[11px] font-semibold text-[#A85D24] dark:bg-[#2C2318] dark:text-[#E09254]">
          Error 404
        </span>

        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-foreground">
          This Shelf Is Empty
        </h1>

        <p className="mx-auto mt-2.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          We couldn&apos;t find the page you were looking for. Head back to the
          main library to keep browsing.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#0B4635] px-6 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#09392b]"
          >
            <Home className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          <Link
            href="/books"
            className="inline-flex items-center rounded-full border border-border bg-card px-6 py-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            Browse All Books
          </Link>
        </div>
      </div>
    </section>
  )
}
