"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, BookOpen, Loader2 } from "lucide-react"

import { API_BASE_URL } from "@/lib/auth"
import { cn } from "@/lib/utils"

export interface Book {
  _id: string
  title: string
  author: string
  category: string
  image: string
  description: string
  totalCopies?: number
  userName?: string
  userEmail?: string
  createdAt?: string
}

const FILTER_CATEGORIES = [
  "All",
  "Fiction",
  "Science",
  "History",
  "Kids",
  "Others",
] as const

export function AllBooksCatalog() {
  const [books, setBooks] = React.useState<Book[]>([])
  const [selectedCategory, setSelectedCategory] =
    React.useState<string>("All")
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const [reloadKey, setReloadKey] = React.useState(0)

  React.useEffect(() => {
    let cancelled = false

    fetch(`${API_BASE_URL}/books`, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load books from the server.")
        }
        return res.json() as Promise<Book[]>
      })
      .then((data) => {
        if (!cancelled) {
          setBooks(Array.isArray(data) ? data : [])
          setError(null)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to connect to the BookNook server."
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
  }, [reloadKey])

  function handleRetry() {
    setIsLoading(true)
    setError(null)
    setReloadKey((k) => k + 1)
  }

  const filteredBooks = React.useMemo(() => {
    if (selectedCategory === "All") return books
    return books.filter(
      (book) => book.category?.toLowerCase() === selectedCategory.toLowerCase()
    )
  }, [books, selectedCategory])

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Banner Card */}
      <div className="mb-8 flex flex-col justify-between gap-6 rounded-2xl border border-border bg-gradient-to-r from-card via-card to-[#EBF2EE]/70 p-6 shadow-sm sm:p-8 lg:flex-row lg:items-end dark:to-[#1E2C26]/50">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A85D24] dark:text-[#E09254]">
            Curated catalog
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            All Books
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Browse the full BookNook catalog and pick a title to borrow.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter books by category"
        >
          {FILTER_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-medium transition-colors",
                  isActive
                    ? "bg-[#0B4635] text-white shadow-sm"
                    : "border border-border bg-card text-foreground/80 hover:bg-muted"
                )}
              >
                {category}
              </button>
            )
          })}
        </div>
      </div>

      {/* Loading Spinner */}
      {isLoading ? (
        <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card/50 p-10">
          <Loader2 className="h-8 w-8 animate-spin text-[#0B4635] dark:text-[#7CD4B2]" />
          <p className="text-sm text-muted-foreground">
            Loading books from the shelf...
          </p>
        </div>
      ) : error ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border border-destructive/30 bg-card p-10 text-center">
          <p className="text-sm font-medium text-destructive">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="rounded-full bg-[#0B4635] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#09392b]"
          >
            Try Again
          </button>
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EBF2EE] text-[#0B4635] dark:bg-[#1E2C26] dark:text-[#7CD4B2]">
            <BookOpen className="h-5 w-5" />
          </span>
          <h2 className="font-serif text-xl font-semibold text-foreground">
            No books found
          </h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            {selectedCategory === "All"
              ? "There are no books in the catalog yet. Be the first to share one!"
              : `No books found in the "${selectedCategory}" category.`}
          </p>
          {selectedCategory !== "All" ? (
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className="mt-1 rounded-full border border-border bg-card px-5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              Show All Books
            </button>
          ) : (
            <Link
              href="/add-book"
              className="mt-1 rounded-full bg-[#0B4635] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#09392b]"
            >
              Add a Book
            </Link>
          )}
        </div>
      ) : (
        /* 3-Column Books Grid */
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((book) => {
            const copies = book.totalCopies ?? 1
            const isAvailable = copies > 0

            return (
              <article
                key={book._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
              >
                {/* Book Cover Image */}
                <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={book.image}
                    alt={book.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />

                  {/* Top-left Category Badge */}
                  <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-medium text-[#141715] shadow-sm backdrop-blur-sm dark:bg-card/95 dark:text-foreground">
                    {book.category}
                  </span>

                  {/* Top-right Copies Left Badge */}
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-medium text-[#141715] shadow-sm backdrop-blur-sm dark:bg-card/95 dark:text-foreground">
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        isAvailable ? "bg-emerald-600" : "bg-destructive"
                      )}
                    />
                    {isAvailable ? `${copies} Left` : "Not Available"}
                  </span>
                </div>

                {/* Card Content */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2 className="line-clamp-1 font-serif text-lg font-bold text-foreground">
                      {book.title}
                    </h2>
                    <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                      {book.author}
                    </p>
                  </div>

                  <Link
                    href={`/books/${book._id}`}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B4635] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#09392b]"
                  >
                    View Details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
