import type { Metadata } from "next"

import { MyBooksShelf } from "@/components/books/MyBooksShelf"

export const metadata: Metadata = {
  title: "BookNook | My Books",
  description: "Manage the books you have shared with the BookNook community.",
}

export default function MyBooksPage() {
  return <MyBooksShelf />
}
