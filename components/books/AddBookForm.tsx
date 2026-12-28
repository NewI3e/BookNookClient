"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronDown,
  Loader2,
  SquarePlus,
  UploadCloud,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { API_BASE_URL, getLoginUrl, useAuth } from "@/lib/auth"

const CATEGORIES = ["Fiction", "Science", "History", "Kids", "Others"] as const

export function AddBookForm() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, token, isLoggedIn } = useAuth()
  const userName = user?.name || ""
  const userEmail = user?.email || ""
  const [title, setTitle] = React.useState("")
  const [author, setAuthor] = React.useState("")
  const [category, setCategory] = React.useState<string>("Fiction")
  const [totalCopies, setTotalCopies] = React.useState<string>("1")
  const [description, setDescription] = React.useState("")
  const [imageFile, setImageFile] = React.useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const fileInputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!isLoggedIn) {
        router.push(getLoginUrl(pathname))
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [isLoggedIn, pathname, router])

  React.useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (JPG or PNG).")
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image size must be under 10 MB.")
      return
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }

    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  function handleRemoveImage(event: React.MouseEvent) {
    event.stopPropagation()
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setImageFile(null)
    setPreviewUrl(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!token) {
      toast.error("Please login first to add a book.")
      router.push(getLoginUrl(pathname))
      return
    }

    if (!title.trim() || !author.trim() || !description.trim()) {
      toast.error("Please fill in the book title, author name, and description.")
      return
    }

    if (!imageFile) {
      toast.error("Please upload a book cover image.")
      return
    }

    const copiesNum = Number(totalCopies)
    if (Number.isNaN(copiesNum) || copiesNum < 1) {
      toast.error("Total copies must be at least 1.")
      return
    }

    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append("title", title.trim())
      formData.append("author", author.trim())
      formData.append("category", category)
      formData.append("totalCopies", String(copiesNum))
      formData.append("description", description.trim())
      formData.append("userName", userName)
      formData.append("userEmail", userEmail)
      formData.append("image", imageFile)

      const response = await fetch(`${API_BASE_URL}/books`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.message || "Failed to add book.")
      }

      toast.success("Book added to the BookNook shelf!")

      // Reset form
      setTitle("")
      setAuthor("")
      setCategory("Fiction")
      setTotalCopies("1")
      setDescription("")
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
      setImageFile(null)
      setPreviewUrl(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while adding the book."
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8"
    >
      <div className="space-y-5">
        {/* Row 1: Book Title & Author Name */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="book-title"
              className="mb-1.5 block text-xs font-medium text-foreground"
            >
              Book Title
            </label>
            <input
              id="book-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Project Hail Mary"
              className="w-full rounded-lg border border-input bg-background/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div>
            <label
              htmlFor="author-name"
              className="mb-1.5 block text-xs font-medium text-foreground"
            >
              Author Name
            </label>
            <input
              id="author-name"
              type="text"
              required
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g. Andy Weir"
              className="w-full rounded-lg border border-input bg-background/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>
        </div>

        {/* Row 2: Category & Total Copies */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="book-category"
              className="mb-1.5 block text-xs font-medium text-foreground"
            >
              Category
            </label>
            <div className="relative">
              <select
                id="book-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full appearance-none rounded-lg border border-input bg-background/60 px-3.5 py-2.5 pr-9 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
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
              htmlFor="total-copies"
              className="mb-1.5 block text-xs font-medium text-foreground"
            >
              Total Copies
            </label>
            <input
              id="total-copies"
              type="number"
              min={1}
              required
              value={totalCopies}
              onChange={(e) => setTotalCopies(e.target.value)}
              placeholder="2"
              className="w-full rounded-lg border border-input bg-background/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>
        </div>

        {/* Row 3: Book Cover Image */}
        <div>
          <label
            htmlFor="book-cover-input"
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Book Cover Image
          </label>
          <input
            ref={fileInputRef}
            id="book-cover-input"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="sr-only"
          />

          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                fileInputRef.current?.click()
              }
            }}
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background/50 px-4 py-6 text-center transition-colors hover:border-primary/50 hover:bg-muted/30 sm:px-6 sm:py-8"
          >
            {previewUrl && imageFile ? (
              <div className="flex flex-col items-center gap-3">
                <div className="relative h-32 w-24 overflow-hidden rounded-lg border border-border shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Book cover preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    aria-label="Remove selected image"
                    className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white transition-colors hover:bg-black"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-xs font-medium text-foreground">
                  {imageFile.name}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Click to change cover image
                </p>
              </div>
            ) : (
              <>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EBF2EE] text-[#0B4635] dark:bg-[#1E2C26] dark:text-[#7CD4B2]">
                  <UploadCloud className="h-5 w-5" />
                </span>
                <p className="mt-3 text-sm font-medium text-foreground">
                  Click to upload cover image (hosted via imgbb)
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Recommended 3:4 portrait ratio, JPG or PNG
                </p>
              </>
            )}
          </div>
        </div>

        {/* Row 4: Short Description */}
        <div>
          <label
            htmlFor="short-description"
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Short Description
          </label>
          <textarea
            id="short-description"
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write a brief summary of what readers can expect..."
            className="w-full resize-y rounded-lg border border-input bg-background/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        {/* Divider */}
        <div className="border-t border-border/70 pt-5">
          {/* Row 5: Read-only Added By fields */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="added-by-name"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Added By (Name)
              </label>
              <input
                id="added-by-name"
                type="text"
                readOnly
                value={userName}
                className="w-full cursor-not-allowed rounded-lg border border-input bg-muted/70 px-3.5 py-2.5 text-sm text-muted-foreground focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="added-by-email"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Added By (Email)
              </label>
              <input
                id="added-by-email"
                type="email"
                readOnly
                value={userEmail}
                className="w-full cursor-not-allowed rounded-lg border border-input bg-muted/70 px-3.5 py-2.5 text-sm text-muted-foreground focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Row 6: Submit Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B4635] px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#09392b] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Adding Book...
              </>
            ) : (
              <>
                <SquarePlus className="h-4 w-4" />
                Add Book
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  )
}
