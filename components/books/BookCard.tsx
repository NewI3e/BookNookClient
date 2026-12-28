import Link from "next/link"
import { ArrowRight } from "lucide-react"

import type { Book } from "@/components/books/AllBooksCatalog"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface BookCardProps {
  book: Book
}

export function BookCard({ book }: BookCardProps) {
  const copies = book.totalCopies ?? 1
  const isAvailable = copies > 0

  return (
    <Card className="group gap-0 rounded-2xl border border-border py-0 shadow-sm ring-0 transition-shadow hover:shadow-md">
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

      {/* Card Title & Author */}
      <CardHeader className="flex-1 px-5 pt-5 pb-4">
        <CardTitle className="line-clamp-1 font-serif text-lg font-bold text-foreground">
          {book.title}
        </CardTitle>
        <CardDescription className="line-clamp-1 text-sm text-muted-foreground">
          {book.author}
        </CardDescription>
      </CardHeader>

      {/* Card Footer CTA */}
      <CardFooter className="border-t-0 bg-transparent px-5 pt-0 pb-5">
        <Link
          href={`/books/${book._id}`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B4635] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#09392b]"
        >
          View Details
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardFooter>

      
    </Card>
  )
}
