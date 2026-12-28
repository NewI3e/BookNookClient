import type { Metadata } from "next"

import { BookDetailsView } from "@/components/books/BookDetailsView"

export const metadata: Metadata = {
  title: "BookNook | Book Details",
  description: "View book details and borrow a copy from BookNook.",
}

export default async function BookDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <BookDetailsView bookId={id} />
}
