import Link from "next/link"
import { AlertTriangle, BookOpen, Home, RotateCcw } from "lucide-react"

interface FriendlyErrorCardProps {
  variant?: "not-found" | "server"
  badge?: string
  title: string
  description: string
  onRetry?: () => void
  secondaryHref?: string
  secondaryLabel?: string
}

export function FriendlyErrorCard({
  variant = "server",
  badge,
  title,
  description,
  onRetry,
  secondaryHref = "/",
  secondaryLabel = "Back to Home",
}: FriendlyErrorCardProps) {
  const isNotFound = variant === "not-found"

  return (
    <div className="mx-auto w-full max-w-lg rounded-2xl border border-border bg-card p-6 text-center shadow-sm sm:rounded-3xl sm:p-10">
      <span
        className={
          isNotFound
            ? "mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF1E6] text-[#A85D24] dark:bg-[#2C2318] dark:text-[#E09254]"
            : "mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF1E6] text-[#A85D24] dark:bg-[#2C2318] dark:text-[#E09254]"
        }
      >
        {isNotFound ? (
          <BookOpen className="h-6 w-6" />
        ) : (
          <AlertTriangle className="h-6 w-6" />
        )}
      </span>

      {badge && (
        <span className="mt-4 inline-block rounded-full bg-[#FAF1E6] px-3 py-0.5 text-[11px] font-semibold text-[#A85D24] dark:bg-[#2C2318] dark:text-[#E09254]">
          {badge}
        </span>
      )}

      <h2 className="mt-3 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {title}
      </h2>

      <p className="mx-auto mt-2.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-full bg-[#0B4635] px-6 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#09392b]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Try Again
          </button>
        ) : (
          <Link
            href="/books"
            className="inline-flex items-center gap-2 rounded-full bg-[#0B4635] px-6 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#09392b]"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Browse All Books
          </Link>
        )}

        <Link
          href={secondaryHref}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          {secondaryHref === "/" && <Home className="h-3.5 w-3.5" />}
          {secondaryLabel}
        </Link>
      </div>
    </div>
  )
}
