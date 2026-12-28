"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ChevronLeft, ChevronRight, SquarePlus } from "lucide-react"
import type { Swiper as SwiperType } from "swiper"
import { Autoplay, EffectFade } from "swiper/modules"
import { Swiper, SwiperSlide } from "swiper/react"

import "swiper/css"
import "swiper/css/effect-fade"

import { cn } from "@/lib/utils"

interface BannerSlide {
  id: number
  badge: string
  titleLine1: string
  titleLine2: string
  description: string
  image: string
  imageAlt: string
}

const BANNER_SLIDES: BannerSlide[] = [
  {
    id: 1,
    badge: "Community Library",
    titleLine1: "Add a Book, Borrow a",
    titleLine2: "Story, Return When Done",
    description:
      "Discover hand-picked titles shared by readers in your neighborhood. Borrow any available book for a few days with zero hassle.",
    image: "/images/image1.jpg",
    imageAlt: "Cozy modern library with warm wooden bookshelves and reading area",
  },
  {
    id: 2,
    badge: "Curated Collection",
    titleLine1: "Explore Fiction, Science,",
    titleLine2: "History & More Together",
    description:
      "Browse books added by fellow readers, check real-time copy availability, and reserve your next weekend read in seconds.",
    image: "/images/image2.jpg",
    imageAlt: "Sunlit library shelves filled with classic and modern books",
  },
  {
    id: 3,
    badge: "Share & Return",
    titleLine1: "Keep Stories Moving,",
    titleLine2: "Build a Reading Circle",
    description:
      "List books from your personal shelf so others can enjoy them, track your active borrows, and return titles with one click.",
    image: "/images/image3.jpg",
    imageAlt: "Warm reading room with stacked books and soft natural light",
  },
]

export function HeroBanner() {
  const swiperRef = React.useRef<SwiperType | null>(null)
  const [activeIndex, setActiveIndex] = React.useState(0)

  return (
    <section
      aria-label="Featured library highlights"
      className="w-full"
    >
      <div className="relative w-full overflow-hidden bg-[#121513]">
        <Swiper
          modules={[Autoplay, EffectFade]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          loop
          autoplay={{
            delay: 4000,
            disableOnInteraction: false,
          }}
          speed={700}
          onSwiper={(swiper) => {
            swiperRef.current = swiper
          }}
          onSlideChange={(swiper) => {
            setActiveIndex(swiper.realIndex)
          }}
          className="w-full"
        >
          {BANNER_SLIDES.map((slide, index) => (
            <SwiperSlide key={slide.id}>
              <div className="relative flex min-h-[460px] w-full flex-col justify-between sm:min-h-[520px] lg:min-h-[560px]">
                {/* Background Image */}
                <Image
                  src={slide.image}
                  alt={slide.imageAlt}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className="object-cover object-center"
                />

                {/* Left-to-right Dark Gradient Overlay */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#0c0e0d]/95 via-[#0c0e0d]/75 to-[#0c0e0d]/25"
                />

                {/* Content Container */}
                <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
                  {/* Main Content */}
                  <div className="max-w-2xl pt-2 sm:pt-4">
                    {/* Top Badge */}
                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-medium text-[#1a1d1b] shadow-sm">
                      <span className="h-2 w-2 rounded-full bg-[#C26D2D]" />
                      {slide.badge}
                    </span>

                    {/* Heading */}
                    <h1 className="mt-5 font-serif text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-[46px]">
                      {slide.titleLine1}
                      <br className="hidden sm:inline" /> {slide.titleLine2}
                    </h1>

                    {/* Subtitle */}
                    <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/80 sm:text-[15px]">
                      {slide.description}
                    </p>

                    {/* CTA Buttons */}
                    <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                      <Link
                        href="/books"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B4635] px-6 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#09392b] sm:w-auto"
                      >
                        Browse Books
                        <ArrowRight className="h-4 w-4" />
                      </Link>

                      <Link
                        href="/add-book"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-[#111827] shadow-sm transition-colors hover:bg-white/90 sm:w-auto"
                      >
                        <SquarePlus className="h-4 w-4" />
                        Share a Book
                      </Link>
                    </div>
                  </div>

                  {/* Bottom Controls Bar */}
                  <div className="mt-10 flex w-full items-center justify-between border-t border-white/15 pt-5">
                    {/* Custom Pagination Dots */}
                    <div
                      className="flex items-center gap-2"
                      role="tablist"
                      aria-label="Banner slides"
                    >
                      {BANNER_SLIDES.map((dotSlide, dotIndex) => {
                        const isActive = dotIndex === activeIndex
                        return (
                          <button
                            key={dotSlide.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            aria-label={`Go to slide ${dotIndex + 1}`}
                            onClick={() =>
                              swiperRef.current?.slideToLoop(dotIndex)
                            }
                            className={cn(
                              "h-1.5 rounded-full transition-all duration-300",
                              isActive
                                ? "w-8 bg-white"
                                : "w-1.5 bg-white/40 hover:bg-white/70"
                            )}
                          />
                        )
                      })}
                    </div>

                    {/* Prev / Next Navigation Buttons */}
                    <div className="flex shrink-0 items-center justify-end gap-2">
                      <button
                        type="button"
                        aria-label="Previous slide"
                        onClick={() => swiperRef.current?.slidePrev()}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next slide"
                        onClick={() => swiperRef.current?.slideNext()}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  )
}
