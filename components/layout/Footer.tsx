import Link from "next/link"
import { BookOpen, Globe } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t border-border/80 bg-card">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
        {/* Left: Logo & Short Line */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 transition-opacity hover:opacity-90"
          >
            <BookOpen
              className="h-5 w-5 text-[#0B4635] dark:text-[#7CD4B2]"
              strokeWidth={2}
            />
            <span className="font-serif text-lg font-semibold tracking-tight text-foreground">
              BookNook
            </span>
          </Link>
          <p className="mt-2.5 max-w-xs text-xs leading-relaxed text-muted-foreground">
            A small online library for sharing, borrowing, and returning great
            reads.
          </p>
        </div>

        {/* Middle: Contact Info */}
        <div className="space-y-1.5 text-xs">
          <p className="font-semibold text-foreground">Contact</p>
          <p>
            <a
              href="mailto:hello@booknook.org"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              hello@booknook.org
            </a>
          </p>
          <p className="text-muted-foreground">142 Maple Reading Lane</p>
        </div>

        {/* Right: Social Links & Copyright */}
        <div className="flex flex-col justify-between md:items-end md:text-right">
          <div>
            <p className="text-xs font-semibold text-foreground">
              Follow BookNook
            </p>
            <div className="mt-2.5 flex items-center gap-3 md:justify-end">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BookNook on X"
                className="text-foreground/80 transition-colors hover:text-foreground"
              >
                {/* New X logo */}
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="h-4 w-4 fill-current"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://booknook.org"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="BookNook website"
                className="text-foreground/80 transition-colors hover:text-foreground"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>

          <p className="mt-5 text-[11px] text-muted-foreground">
            &copy; {new Date().getFullYear()} BookNook. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
