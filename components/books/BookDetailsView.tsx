"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Loader2,
  User,
  X,
} from "lucide-react"
import { toast } from "sonner"

import type { Book } from "@/components/books/AllBooksCatalog"
import { FriendlyErrorCard } from "@/components/ui/FriendlyErrorCard"
import { API_BASE_URL, getLoginUrl, useAuth } from "@/lib/auth"
import { cn } from "@/lib/utils"

interface BookDetailsViewProps {
  bookId: string
}

function getDefaultReturnDate(): string {
  const date = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
  return date.toISOString().split("T")[0]
}

function getMinReturnDate(): string {
  const date = new Date(Date.now() + 24 * 60 * 60 * 1000)
  return date.toISOString().split("T")[0]
}

export function BookDetailsView({ bookId }: BookDetailsViewProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, token, isLoggedIn } = useAuth()

  const [book, setBook] = React.useState<Book | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorType, setErrorType] = React.useState<"not-found" | "server" | null>(
    null
  )
  const [reloadKey, setReloadKey] = React.useState(0)

  const [borrowModalOpen, setBorrowModalOpen] = React.useState(false)
  const [returnDate, setReturnDate] = React.useState(getDefaultReturnDate)
  const [isBorrowing, setIsBorrowing] = React.useState(false)

  // Private route: redirect unauthenticated users to /login
  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!isLoggedIn) {
        router.push(getLoginUrl(pathname))
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [isLoggedIn, pathname, router])

  // Fetch book details
  React.useEffect(() => {
    let cancelled = false

    fetch(`${API_BASE_URL}/books/${bookId}`, { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 400 || res.status === 404) {
          throw new Error("NOT_FOUND")
        }
        if (!res.ok) {
          throw new Error("SERVER_ERROR")
        }
        return res.json() as Promise<Book>
      })
      .then((data) => {
        if (!cancelled) {
          setBook(data)
          setErrorType(null)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorType(
            err instanceof Error && err.message === "NOT_FOUND"
              ? "not-found"
              : "server"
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
  }, [bookId, reloadKey])

  async function handleConfirmBorrow(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!book) return

    if (!token) {
      toast.error("Please login first to borrow a book.")
      router.push(getLoginUrl(pathname))
      return
    }

    setIsBorrowing(true)

    try {
      const response = await fetch(`${API_BASE_URL}/borrows`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookId: book._id,
          returnDate,
        }),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || "Failed to borrow book.")
      }

      setBook((prev) =>
        prev
          ? {
              ...prev,
              totalCopies:
                typeof data?.totalCopies === "number"
                  ? data.totalCopies
                  : Math.max(0, (prev.totalCopies ?? 1) - 1),
            }
          : prev
      )

      toast.success(`You borrowed "${book.title}"!`)
      setBorrowModalOpen(false)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to borrow book."
      )
    } finally {
      setIsBorrowing(false)
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-[#0B4635] dark:text-[#7CD4B2]" />
        <p className="text-sm text-muted-foreground">
          Checking your session...
        </p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-[#0B4635] dark:text-[#7CD4B2]" />
        <p className="text-sm text-muted-foreground">
          Loading book details...
        </p>
      </div>
    )
  }

  if (errorType || !book) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        {errorType === "not-found" || !errorType ? (
          <FriendlyErrorCard
            variant="not-found"
            badge="Book Not Found"
            title="We Couldn't Find That Book"
            description="This book link may be outdated or the title is no longer on the shelf."
            secondaryHref="/"
            secondaryLabel="Back to Home"
          />
        ) : (
          <FriendlyErrorCard
            variant="server"
            badge="Connection Issue"
            title="Unable to Load Book Details"
            description="We're having trouble reaching the library right now. Please try again in a moment."
            onRetry={() => {
              setIsLoading(true)
              setErrorType(null)
              setReloadKey((k) => k + 1)
            }}
            secondaryHref="/books"
            secondaryLabel="Browse All Books"
          />
        )}
      </section>
    )
  }

  const copies = book.totalCopies ?? 1
  const isAvailable = copies > 0

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/books"
        className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-[#0B4635] transition-opacity hover:opacity-80 dark:text-[#7CD4B2]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to All Books
      </Link>

      <div className="grid grid-cols-1 gap-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:gap-8 sm:rounded-3xl sm:p-8 md:grid-cols-12">
        {/* Book Cover */}
        <div className="md:col-span-5">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-border/60 bg-muted shadow-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={book.image}
              alt={book.title}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Book Information */}
        <div className="flex flex-col justify-between md:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-[#FAF1E6] px-3 py-1 text-xs font-medium text-[#A85D24] dark:bg-[#2C2318] dark:text-[#E09254]">
                {book.category}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground">
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    isAvailable ? "bg-emerald-600" : "bg-destructive"
                  )}
                />
                {isAvailable ? `${copies} Copies Available` : "Not Available"}
              </span>
            </div>

            <h1 className="mt-4 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {book.title}
            </h1>
            <p className="mt-1.5 text-base text-muted-foreground">
              by{" "}
              <span className="font-medium text-foreground">{book.author}</span>
            </p>

            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              {book.description}
            </p>

            {/* Book Metadata Pills */}
            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
              <div className="rounded-xl border border-border bg-background/60 px-3.5 py-2.5">
                <p className="text-[11px] text-muted-foreground">Loan Period</p>
                <p className="mt-0.5 text-xs font-semibold text-foreground sm:text-sm">
                  14 Days
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background/60 px-3.5 py-2.5">
                <p className="text-[11px] text-muted-foreground">Language</p>
                <p className="mt-0.5 text-xs font-semibold text-foreground sm:text-sm">
                  English
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background/60 px-3.5 py-2.5">
                <p className="text-[11px] text-muted-foreground">Condition</p>
                <p className="mt-0.5 text-xs font-semibold text-foreground sm:text-sm">
                  Hardcover
                </p>
              </div>
            </div>

            {/* Added By Card */}
            {(book.userName || book.userEmail) && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EBF2EE] text-[#0B4635] dark:bg-[#1E2C26] dark:text-[#7CD4B2]">
                    <User className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Added by
                    </p>
                    <p className="truncate text-xs font-medium text-foreground sm:text-sm">
                      {book.userName || "BookNook Member"}
                      {book.userEmail ? ` · ${book.userEmail}` : ""}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#EBF2EE] px-3 py-1 text-[11px] font-medium text-[#0B4635] dark:bg-[#1E2C26] dark:text-[#7CD4B2]">
                  Community Lender
                </span>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={!isAvailable}
              onClick={() => {
                if (!isLoggedIn) {
                  router.push(getLoginUrl(pathname))
                  return
                }
                setBorrowModalOpen(true)
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B4635] px-7 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#09392b] disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground sm:w-auto"
            >
              <BookOpen className="h-4 w-4" />
              {isAvailable ? "Borrow This Book" : "Not Available"}
            </button>
          </div>
        </div>
      </div>

      {/* Borrow Modal */}
      {borrowModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="borrow-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-xl sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A85D24] dark:text-[#E09254]">
                  Confirm borrow
                </p>
                <h2
                  id="borrow-modal-title"
                  className="mt-1 font-serif text-2xl font-bold text-foreground"
                >
                  {book.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBorrowModalOpen(false)}
                aria-label="Close borrow modal"
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmBorrow} className="space-y-4">
              <div>
                <label
                  htmlFor="borrow-user-name"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  User Name
                </label>
                <input
                  id="borrow-user-name"
                  type="text"
                  readOnly
                  value={user?.name || ""}
                  className="w-full cursor-not-allowed rounded-lg border border-input bg-muted/70 px-3.5 py-2.5 text-sm text-muted-foreground focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="borrow-user-email"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  User Email
                </label>
                <input
                  id="borrow-user-email"
                  type="email"
                  readOnly
                  value={user?.email || ""}
                  className="w-full cursor-not-allowed rounded-lg border border-input bg-muted/70 px-3.5 py-2.5 text-sm text-muted-foreground focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="borrow-return-date"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Return Date
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="borrow-return-date"
                    type="date"
                    required
                    min={getMinReturnDate()}
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background/60 py-2.5 pr-3.5 pl-10 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setBorrowModalOpen(false)}
                  className="rounded-full border border-border px-5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isBorrowing}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0B4635] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#09392b] disabled:opacity-60"
                >
                  {isBorrowing && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  {isBorrowing ? "Borrowing..." : "Confirm Borrow"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
