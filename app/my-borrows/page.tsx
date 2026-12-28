import type { Metadata } from "next"

import { MyBorrowsTable } from "@/components/borrows/MyBorrowsTable"

export const metadata: Metadata = {
  title: "BookNook | My Borrows",
  description:
    "View and manage the books you are currently borrowing from BookNook.",
}

export default function MyBorrowsPage() {
  return <MyBorrowsTable />
}
