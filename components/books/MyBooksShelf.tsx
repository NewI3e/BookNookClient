"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  BookOpen,
  ChevronDown,
  Loader2,
  SquarePlus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react"
import { toast } from "sonner"

import type { Book } from "@/components/books/AllBooksCatalog"
import { FriendlyErrorCard } from "@/components/ui/FriendlyErrorCard"
import { API_BASE_URL, getLoginUrl, useAuth } from "@/lib/auth"

const CATEGORIES = ["Fiction", "Science", "History", "Kids", "Others"] as const

export function MyBooksShelf() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, token, isLoggedIn } = useAuth()

  const [books, setBooks] = React.useState<Book[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  // Edit modal state
  const [editingBook, setEditingBook] = React.useState<Book | null>(null)
  const [editTitle, setEditTitle] = React.useState("")
  const [editAuthor, setEditAuthor] = React.useState("")
  const [editCategory, setEditCategory] = React.useState<string>("Fiction")
  const [editCopies, setEditCopies] = React.useState<string>("1")
  const [editDescription, setEditDescription] = React.useState("")
  const [editImageFile, setEditImageFile] = React.useState<File | null>(null)
  const [editPreviewUrl, setEditPreviewUrl] = React.useState<string | null>(
    null
  )
  const [isSaving, setIsSaving] = React.useState(false)
  const editFileInputRef = React.useRef<HTMLInputElement>(null)

  // Delete confirm modal state
  const [deletingBook, setDeletingBook] = React.useState<Book | null>(null)
  const [isDeleting, setIsDeleting] = React.useState(false)

  // Redirect unauthenticated users to /login
  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!isLoggedIn) {
        router.push(getLoginUrl(pathname))
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [isLoggedIn, pathname, router])

  // Fetch only the logged-in user's books
  React.useEffect(() => {
    if (!user?.email) return

    let cancelled = false

    fetch(
      `${API_BASE_URL}/books?email=${encodeURIComponent(user.email)}`,
      { cache: "no-store" }
    )
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load your books.")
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
  }, [user?.email, reloadKey])

  // Cleanup object URL for edit preview
  React.useEffect(() => {
    return () => {
      if (editPreviewUrl && editPreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(editPreviewUrl)
      }
    }
  }, [editPreviewUrl])

  function openEditModal(book: Book) {
    setEditingBook(book)
    setEditTitle(book.title)
    setEditAuthor(book.author)
    setEditCategory(book.category || "Fiction")
    setEditCopies(String(book.totalCopies ?? 1))
    setEditDescription(book.description || "")
    setEditImageFile(null)
    setEditPreviewUrl(book.image)
  }

  function closeEditModal() {
    if (editPreviewUrl && editPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(editPreviewUrl)
    }
    setEditingBook(null)
    setEditImageFile(null)
    setEditPreviewUrl(null)
  }

  function handleEditFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (JPG or PNG).")
      return
    }

    if (editPreviewUrl && editPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(editPreviewUrl)
    }
    setEditImageFile(file)
    setEditPreviewUrl(URL.createObjectURL(file))
  }

  async function handleSaveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editingBook) return

    if (!token) {
      toast.error("Please login again to update this book.")
      router.push(getLoginUrl(pathname))
      return
    }

    const copiesNum = Number(editCopies)
    if (Number.isNaN(copiesNum) || copiesNum < 0) {
      toast.error("Copies must be a non-negative number.")
      return
    }

    setIsSaving(true)

    try {
      const formData = new FormData()
      formData.append("title", editTitle.trim())
      formData.append("author", editAuthor.trim())
      formData.append("category", editCategory)
      formData.append("totalCopies", String(copiesNum))
      formData.append("description", editDescription.trim())
      if (editImageFile) {
        formData.append("image", editImageFile)
      }

      const response = await fetch(
        `${API_BASE_URL}/books/${editingBook._id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || "Failed to update book.")
      }

      const updatedBook = data.book as Book
      setBooks((prev) =>
        prev.map((item) =>
          item._id === updatedBook._id ? updatedBook : item
        )
      )

      toast.success("Book updated successfully!")
      closeEditModal()
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update book."
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function handleConfirmDelete() {
    if (!deletingBook) return

    if (!token) {
      toast.error("Please login again to delete this book.")
      router.push(getLoginUrl(pathname))
      return
    }

    setIsDeleting(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/books/${deletingBook._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || "Failed to delete book.")
      }

      setBooks((prev) => prev.filter((item) => item._id !== deletingBook._id))
      toast.success(`"${deletingBook.title}" was removed from your shelf.`)
      setDeletingBook(null)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete book."
      )
    } finally {
      setIsDeleting(false)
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
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-border bg-gradient-to-r from-card via-card to-[#EBF2EE]/70 p-6 shadow-sm sm:flex-row sm:items-center sm:p-8 dark:to-[#1E2C26]/50">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A85D24] dark:text-[#E09254]">
            Personal shelf
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            My Books
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Books you have shared with the BookNook community.
          </p>
        </div>

        <Link
          href="/add-book"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B4635] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#09392b] sm:w-fit"
        >
          <SquarePlus className="h-4 w-4" />
          Add Book
        </Link>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-10">
          <Loader2 className="h-8 w-8 animate-spin text-[#0B4635] dark:text-[#7CD4B2]" />
          <p className="text-sm text-muted-foreground">
            Loading your shared books...
          </p>
        </div>
      ) : error ? (
        <div className="py-4">
          <FriendlyErrorCard
            variant="server"
            badge="Shelf Unavailable"
            title="Unable to Load Your Shelf"
            description="We couldn't fetch your shared books right now. Please try again in a moment."
            onRetry={() => {
              setIsLoading(true)
              setReloadKey((k) => k + 1)
            }}
            secondaryHref="/books"
            secondaryLabel="Browse All Books"
          />
        </div>
      ) : books.length === 0 ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EBF2EE] text-[#0B4635] dark:bg-[#1E2C26] dark:text-[#7CD4B2]">
            <BookOpen className="h-5 w-5" />
          </span>
          <h2 className="font-serif text-xl font-semibold text-foreground">
            Your shelf is empty
          </h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            You haven&apos;t added any books yet. Share your first book with the
            community!
          </p>
          <Link
            href="/add-book"
            className="mt-1 inline-flex items-center gap-2 rounded-full bg-[#0B4635] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#09392b]"
          >
            <SquarePlus className="h-4 w-4" />
            Add a Book
          </Link>
        </div>
      ) : (
        <>
          {/* Mobile Card List */}
          <div className="space-y-4 md:hidden">
            {books.map((book) => (
              <div
                key={book._id}
                className="rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex items-start gap-3.5">
                  <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={book.image}
                      alt={book.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-serif text-base font-semibold text-foreground">
                      {book.title}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {book.author}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="inline-block rounded-full bg-[#FAF1E6] px-2.5 py-0.5 text-[11px] font-medium text-[#A85D24] dark:bg-[#2C2318] dark:text-[#E09254]">
                        {book.category}
                      </span>
                      <span className="text-xs font-medium text-foreground">
                        {book.totalCopies ?? 1}{" "}
                        {(book.totalCopies ?? 1) === 1 ? "copy" : "copies"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-border/70 pt-3">
                  <button
                    type="button"
                    onClick={() => openEditModal(book)}
                    className="flex-1 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingBook(book)}
                    className="flex-1 rounded-full bg-[#C82323] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#a81c1c]"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-xs font-semibold text-muted-foreground">
                    <th className="px-6 py-4">Book</th>
                    <th className="px-6 py-4">Author</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Copies</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/80 text-sm">
                  {books.map((book) => (
                    <tr
                      key={book._id}
                      className="transition-colors hover:bg-muted/25"
                    >
                      {/* Book Thumbnail + Title */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3.5">
                          <div className="h-12 w-9 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={book.image}
                              alt={book.title}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <span className="font-serif font-semibold text-foreground">
                            {book.title}
                          </span>
                        </div>
                      </td>

                      {/* Author */}
                      <td className="px-6 py-4 text-muted-foreground">
                        {book.author}
                      </td>

                      {/* Category Pill */}
                      <td className="px-6 py-4">
                        <span className="inline-block rounded-full bg-[#FAF1E6] px-3 py-1 text-xs font-medium text-[#A85D24] dark:bg-[#2C2318] dark:text-[#E09254]">
                          {book.category}
                        </span>
                      </td>

                      {/* Copies */}
                      <td className="px-6 py-4 font-medium text-foreground">
                        {book.totalCopies ?? 1}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(book)}
                            className="rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingBook(book)}
                            className="rounded-full bg-[#C82323] px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#a81c1c]"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Edit Book Modal */}
      {editingBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-book-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-xl sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A85D24] dark:text-[#E09254]">
                  Update book
                </p>
                <h2
                  id="edit-book-modal-title"
                  className="mt-1 font-serif text-2xl font-bold text-foreground"
                >
                  Edit Book Details
                </h2>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                aria-label="Close edit modal"
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edit-title"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Book Title
                  </label>
                  <input
                    id="edit-title"
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background/60 px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-author"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Author Name
                  </label>
                  <input
                    id="edit-author"
                    type="text"
                    required
                    value={editAuthor}
                    onChange={(e) => setEditAuthor(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background/60 px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edit-category"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Category
                  </label>
                  <div className="relative">
                    <select
                      id="edit-category"
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="w-full appearance-none rounded-lg border border-input bg-background/60 px-3.5 py-2 pr-9 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="edit-copies"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Total Copies
                  </label>
                  <input
                    id="edit-copies"
                    type="number"
                    min={0}
                    required
                    value={editCopies}
                    onChange={(e) => setEditCopies(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background/60 px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                  />
                </div>
              </div>

              {/* Cover Image */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Cover Image
                </label>
                <input
                  ref={editFileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleEditFileChange}
                  className="sr-only"
                />
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => editFileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      editFileInputRef.current?.click()
                    }
                  }}
                  className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-border bg-background/50 p-3 transition-colors hover:border-primary/50"
                >
                  {editPreviewUrl && (
                    <div className="h-14 w-10 shrink-0 overflow-hidden rounded border border-border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={editPreviewUrl}
                        alt="Cover preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <UploadCloud className="h-4 w-4 text-[#0B4635] dark:text-[#7CD4B2]" />
                    <span>
                      {editImageFile
                        ? editImageFile.name
                        : "Click to replace cover image (optional)"}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-description"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Short Description
                </label>
                <textarea
                  id="edit-description"
                  rows={3}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full resize-y rounded-lg border border-input bg-background/60 px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="rounded-full border border-border px-5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0B4635] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#09392b] disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-book-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-xl sm:p-6">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <Trash2 className="h-5 w-5" />
              </span>
              <div>
                <h2
                  id="delete-book-modal-title"
                  className="font-serif text-xl font-bold text-foreground"
                >
                  Delete Book?
                </h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Are you sure you want to remove{" "}
                  <span className="font-semibold text-foreground">
                    &ldquo;{deletingBook.title}&rdquo;
                  </span>{" "}
                  from your shelf? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingBook(null)}
                className="rounded-full border border-border px-5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 rounded-full bg-[#C82323] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#a81c1c] disabled:opacity-60"
              >
                {isDeleting && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                {isDeleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
