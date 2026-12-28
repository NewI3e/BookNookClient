import { HeroBanner } from "@/components/home/HeroBanner"
import { HowBorrowingWorks } from "@/components/home/HowBorrowingWorks"
import { NewArrivals } from "@/components/home/NewArrivals"
import { TopCategories } from "@/components/home/TopCategories"

export default function HomePage() {
  return (
    <>
      <HeroBanner />
      <NewArrivals />
      <HowBorrowingWorks />
      <TopCategories />
    </>
  )
}
