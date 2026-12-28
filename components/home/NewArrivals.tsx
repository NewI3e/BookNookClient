"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, BookOpen, Loader2 } from "lucide-react"

import type { Book } from "@/components/books/AllBooksCatalog"
import { BookCard } from "@/components/books/BookCard"
import { FriendlyErrorCard } from "@/components/ui/FriendlyErrorCard"
import { API_BASE_URL } from "@/lib/auth"

export function NewArrivals() {
  const [books, setBooks] = React.useState<Book[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false

    fetch(`${API_BASE_URL}/books?limit=6`, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load new arrivals.")
        }
        return res.json() as Promise<Book[]>
      })
      .then((data) => {
        if (!cancelled) {
          setBooks(Array.isArray(data) ? data.slice(0, 6) : [])
          setError(null)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load new arrivals."
          )
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A85D24] dark:text-[#E09254]">
            Fresh on the shelves
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            New Arrivals
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            The latest six books added to our community shelves.
          </p>
        </div>

        <Link
          href="/books"
          className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-foreground/80 transition-colors hover:text-foreground"
        >
          View full catalog
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card/50 p-10">
          <Loader2 className="h-8 w-8 animate-spin text-[#0B4635] dark:text-[#7CD4B2]" />
          <p className="text-sm text-muted-foreground">
            Loading newest books...
          </p>
        </div>
      ) : error ? (
        <div className="py-4">
          <FriendlyErrorCard
            variant="server"
            badge="Library Unavailable"
            title="Couldn't Load New Arrivals"
            description="We're having trouble loading the latest books right now. Please check back shortly."
            secondaryHref="/books"
            secondaryLabel="Browse All Books"
          />
        </div>
      ) : books.length === 0 ? (
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-10 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EBF2EE] text-[#0B4635] dark:bg-[#1E2C26] dark:text-[#7CD4B2]">
            <BookOpen className="h-5 w-5" />
          </span>
          <p className="text-sm text-muted-foreground">
            No books have been added yet.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <Link
              href="/books"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-2.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
            >
              See All Books
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </>
      )}
    </section>
  )
}
