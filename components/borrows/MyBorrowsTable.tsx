"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { BookOpen, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { FriendlyErrorCard } from "@/components/ui/FriendlyErrorCard"
import { API_BASE_URL, getLoginUrl, useAuth } from "@/lib/auth"

interface BorrowRecord {
  _id: string
  bookId: string
  bookTitle: string
  bookImage: string
  userEmail: string
  borrowDate: string
  returnDate: string
}

function formatDate(value: string): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toISOString().split("T")[0]
}

export function MyBorrowsTable() {
  const router = useRouter()
  const pathname = usePathname()
  const { token, isLoggedIn } = useAuth()

  const [borrows, setBorrows] = React.useState<BorrowRecord[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [returningId, setReturningId] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  // Private route: redirect unauthenticated users to /login
  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!isLoggedIn) {
        router.push(getLoginUrl(pathname))
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [isLoggedIn, pathname, router])

  // Fetch logged-in user's borrows
  React.useEffect(() => {
    if (!token) return

    let cancelled = false

    fetch(`${API_BASE_URL}/borrows`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load your borrowed books.")
        }
        return res.json() as Promise<BorrowRecord[]>
      })
      .then((data) => {
        if (!cancelled) {
          setBorrows(Array.isArray(data) ? data : [])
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
  }, [token, reloadKey])

  async function handleReturnBook(borrow: BorrowRecord) {
    if (!token) {
      toast.error("Please login again to return this book.")
      router.push(getLoginUrl(pathname))
      return
    }

    setReturningId(borrow._id)

    try {
      const response = await fetch(`${API_BASE_URL}/borrows/${borrow._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || "Failed to return book.")
      }

      setBorrows((prev) => prev.filter((item) => item._id !== borrow._id))
      toast.success(`Returned "${borrow.bookTitle}". Thank you!`)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to return book."
      )
    } finally {
      setReturningId(null)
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

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Banner Card */}
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-border bg-gradient-to-r from-card via-card to-[#EBF2EE]/70 p-6 shadow-sm sm:flex-row sm:items-end sm:p-8 dark:to-[#1E2C26]/50">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A85D24] dark:text-[#E09254]">
            Reading queue
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            My Borrows
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Books you are currently borrowing. Return a book when you finish
            reading so others can borrow it.
          </p>
        </div>

        <span className="inline-flex w-fit items-center rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-foreground shadow-xs">
          {borrows.length}{" "}
          {borrows.length === 1 ? "Active Borrow" : "Active Borrows"}
        </span>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-10">
          <Loader2 className="h-8 w-8 animate-spin text-[#0B4635] dark:text-[#7CD4B2]" />
          <p className="text-sm text-muted-foreground">
            Loading your borrowed books...
          </p>
        </div>
      ) : error ? (
        <div className="py-4">
          <FriendlyErrorCard
            variant="server"
            badge="Queue Unavailable"
            title="Unable to Load Your Borrows"
            description="We couldn't fetch your borrowed books right now. Please try again in a moment."
            onRetry={() => {
              setIsLoading(true)
              setReloadKey((k) => k + 1)
            }}
            secondaryHref="/books"
            secondaryLabel="Browse All Books"
          />
        </div>
      ) : borrows.length === 0 ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EBF2EE] text-[#0B4635] dark:bg-[#1E2C26] dark:text-[#7CD4B2]">
            <BookOpen className="h-5 w-5" />
          </span>
          <h2 className="font-serif text-xl font-semibold text-foreground">
            No active borrows
          </h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            You haven&apos;t borrowed any books yet. Browse the catalog to find
            your next read!
          </p>
          <Link
            href="/books"
            className="mt-1 rounded-full bg-[#0B4635] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#09392b]"
          >
            Browse All Books
          </Link>
        </div>
      ) : (
        <>
          {/* Mobile Card List */}
          <div className="space-y-4 md:hidden">
            {borrows.map((borrow) => {
              const isReturning = returningId === borrow._id

              return (
                <div
                  key={borrow._id}
                  className="rounded-2xl border border-border bg-card p-4 shadow-sm"
                >
                  <Link
                    href={`/books/${borrow.bookId}`}
                    className="flex items-start gap-3.5 transition-opacity hover:opacity-85"
                  >
                    <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={borrow.bookImage}
                        alt={borrow.bookTitle}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-serif text-base font-semibold text-foreground">
                        {borrow.bookTitle}
                      </h3>
                      <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="block text-[11px] text-muted-foreground">
                            Borrowed
                          </span>
                          <span className="font-medium text-foreground">
                            {formatDate(borrow.borrowDate)}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[11px] text-muted-foreground">
                            Return By
                          </span>
                          <span className="font-medium text-[#A85D24] dark:text-[#E09254]">
                            {formatDate(borrow.returnDate)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>

                  <div className="mt-4 border-t border-border/70 pt-3">
                    <button
                      type="button"
                      disabled={isReturning}
                      onClick={() => handleReturnBook(borrow)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B4635] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#09392b] disabled:opacity-60"
                    >
                      {isReturning && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      {isReturning ? "Returning..." : "Return Book"}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-xs font-semibold text-muted-foreground">
                    <th className="px-6 py-4">Book</th>
                    <th className="px-6 py-4">Borrow Date</th>
                    <th className="px-6 py-4">Return Date</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/80 text-sm">
                  {borrows.map((borrow) => {
                    const isReturning = returningId === borrow._id

                    return (
                      <tr
                        key={borrow._id}
                        className="transition-colors hover:bg-muted/25"
                      >
                        {/* Book Thumbnail + Title */}
                        <td className="px-6 py-4">
                          <Link
                            href={`/books/${borrow.bookId}`}
                            className="flex items-center gap-3.5 transition-opacity hover:opacity-85"
                          >
                            <div className="h-12 w-9 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={borrow.bookImage}
                                alt={borrow.bookTitle}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <span className="font-serif font-semibold text-foreground">
                              {borrow.bookTitle}
                            </span>
                          </Link>
                        </td>

                        {/* Borrow Date */}
                        <td className="px-6 py-4 text-muted-foreground">
                          {formatDate(borrow.borrowDate)}
                        </td>

                        {/* Return Date */}
                        <td className="px-6 py-4 font-medium text-[#A85D24] dark:text-[#E09254]">
                          {formatDate(borrow.returnDate)}
                        </td>

                        {/* Return Book Button */}
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            disabled={isReturning}
                            onClick={() => handleReturnBook(borrow)}
                            className="inline-flex items-center gap-2 rounded-full bg-[#0B4635] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#09392b] disabled:opacity-60"
                          >
                            {isReturning && (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            )}
                            {isReturning ? "Returning..." : "Return Book"}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
