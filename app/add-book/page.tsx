import type { Metadata } from "next"

import { AddBookForm } from "@/components/books/AddBookForm"

export const metadata: Metadata = {
  title: "BookNook | Add Book",
  description: "Share a book from your personal shelf so other BookNook members can borrow it.",
}

export default function AddBookPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A85D24] dark:text-[#E09254]">
          Contribute to the shelf
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Add a Book
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Share a book from your personal shelf so other BookNook members can
          borrow it.
        </p>
      </div>

      <AddBookForm />
    </section>
  )
}
