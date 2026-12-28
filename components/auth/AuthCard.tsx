import Image from "next/image"
import Link from "next/link"
import { BookOpen } from "lucide-react"

interface AuthCardProps {
  badge: string
  quote: string
  quoteSubtitle: string
  eyebrow: string
  title: string
  subtitle: string
  children: React.ReactNode
}

export function AuthCard({
  badge,
  quote,
  quoteSubtitle,
  eyebrow,
  title,
  subtitle,
  children,
}: AuthCardProps) {
  return (
    <section className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-3xl border border-border bg-card shadow-xl md:grid-cols-12">
        {/* Left Image & Quote Panel */}
        <div className="relative flex min-h-[200px] flex-col justify-between p-6 text-white sm:min-h-[240px] sm:p-7 md:col-span-5 md:min-h-[540px]">
          <Image
            src="/images/image1.jpg"
            alt="Cozy library bookshelves"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/30"
          />

          {/* Top Brand */}
          <Link
            href="/"
            className="relative z-10 inline-flex w-fit items-center gap-2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 backdrop-blur-sm">
              <BookOpen className="h-4 w-4 text-white" />
            </span>
            <span className="font-serif text-lg font-semibold tracking-tight text-white">
              BookNook
            </span>
          </Link>

          {/* Bottom Quote */}
          <div className="relative z-10 mt-10">
            <span className="inline-block rounded-full bg-white px-3 py-0.5 text-[11px] font-medium text-[#141715]">
              {badge}
            </span>
            <h2 className="mt-3 font-serif text-xl font-bold leading-snug sm:text-2xl">
              &ldquo;{quote}&rdquo;
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-white/80">
              {quoteSubtitle}
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center p-5 sm:p-10 md:col-span-7">
          <div className="mb-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A85D24] dark:text-[#E09254]">
              {eyebrow}
            </p>
            <h1 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </section>
  )
}
