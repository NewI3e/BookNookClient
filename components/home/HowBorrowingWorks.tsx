import { BookCheck, BookOpen, Calendar } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const STEPS = [
  {
    number: "01",
    title: "Browse & Pick a Title",
    description:
      "Explore books shared by neighbors across Fiction, Science, History, and Kids shelves.",
    icon: BookOpen,
    accent: "sage" as const,
  },
  {
    number: "02",
    title: "Borrow for a Few Days",
    description:
      "Confirm your borrow in one click. Available copy counts update automatically so everyone stays in sync.",
    icon: Calendar,
    accent: "amber" as const,
  },
  {
    number: "03",
    title: "Return When Finished",
    description:
      "Track due dates in My Borrows and mark a book returned so the next reader can enjoy it.",
    icon: BookCheck,
    accent: "sage" as const,
  },
]

export function HowBorrowingWorks() {
  return (
    <section className="border-t border-border/70">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A85D24] dark:text-[#E09254]">
            Simple &amp; community-led
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            How Borrowing Works
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Three simple steps to share and borrow books across the BookNook
            community.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon
            return (
              <Card
                key={step.number}
                className="rounded-2xl border border-border bg-card py-6 shadow-xs ring-0"
              >
                <CardContent className="px-6">
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl",
                        step.accent === "sage"
                          ? "bg-[#EBF2EE] text-[#0B4635] dark:bg-[#1E2C26] dark:text-[#7CD4B2]"
                          : "bg-[#FAF1E6] text-[#A85D24] dark:bg-[#2C2318] dark:text-[#E09254]"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </span>

                    <span className="font-serif text-sm font-semibold text-[#A85D24] dark:text-[#E09254]">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-5 font-serif text-lg font-bold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
