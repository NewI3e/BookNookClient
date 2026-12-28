import type { Metadata } from "next"

import { AllBooksCatalog } from "@/components/books/AllBooksCatalog"

export const metadata: Metadata = {
  title: "BookNook | All Books",
  description:
    "Browse the full BookNook catalog and pick a title to borrow.",
}

export default function AllBooksPage() {
  return <AllBooksCatalog />
}
