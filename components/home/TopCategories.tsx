import Link from "next/link"
import {
  ArrowRight,
  BookOpen,
  Compass,
  FlaskConical,
  Sparkles,
} from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const CATEGORIES = [
  {
    name: "Fiction",
    description: "Literary novels, mysteries, and contemporary stories.",
    count: "42 Titles",
    icon: BookOpen,
    accent: "sage" as const,
  },
  {
    name: "Science",
    description: "Astronomy, ecology, physics, and natural history.",
    count: "28 Titles",
    icon: FlaskConical,
    accent: "amber" as const,
  },
  {
    name: "History",
    description: "World chronicles, biographies, and cultural essays.",
    count: "31 Titles",
    icon: Compass,
    accent: "sage" as const,
  },
  {
    name: "Kids",
    description: "Illustrated adventures and bedtime favorites.",
    count: "24 Titles",
    icon: Sparkles,
    accent: "amber" as const,
  },
]

export function TopCategories() {
  return (
    <section className="border-t border-border/70">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A85D24] dark:text-[#E09254]">
            Explore by genre
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Top Categories
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Jump straight into the shelves our readers visit most.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category) => {
            const Icon = category.icon
            return (
              <Link
                key={category.name}
                href={`/books?category=${encodeURIComponent(category.name)}`}
                className="group block"
              >
                <Card className="h-full rounded-2xl border border-border bg-card py-6 shadow-xs ring-0 transition-all group-hover:border-primary/40 group-hover:shadow-md">
                  <CardContent className="flex h-full flex-col justify-between px-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <span
                          className={cn(
                            "flex h-10 w-10 items-center justify-center rounded-xl",
                            category.accent === "sage"
                              ? "bg-[#EBF2EE] text-[#0B4635] dark:bg-[#1E2C26] dark:text-[#7CD4B2]"
                              : "bg-[#FAF1E6] text-[#A85D24] dark:bg-[#2C2318] dark:text-[#E09254]"
                          )}
                        >
                          <Icon className="h-5 w-5" />
                        </span>

                        <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-foreground" />
                      </div>

                      <h3 className="mt-5 font-serif text-lg font-bold text-foreground">
                        {category.name}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        {category.description}
                      </p>
                    </div>

                    <p className="mt-5 text-[11px] font-semibold text-[#A85D24] dark:text-[#E09254]">
                      {category.count}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
