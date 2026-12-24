"use client"

import { useRef } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Heart } from "lucide-react"

export interface FavoriteCarouselItem {
  slug: string
  title: string
  location: string
  price: string
  image: string
}

export function FavoritesCarousel({ items }: { items: FavoriteCarouselItem[] }) {
  const trackRef = useRef<HTMLUListElement>(null)

  const scrollByCard = (direction: 1 | -1) => {
    const track = trackRef.current
    if (!track) return
    const card = track.querySelector("li")
    const step = card ? card.getBoundingClientRect().width + 16 : 280
    track.scrollBy({ left: direction * step, behavior: "smooth" })
  }

  return (
    <div className="relative">
      <button
        aria-label="Scroll favorites left"
        className="absolute -left-2 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-line bg-card shadow-card lg:grid"
        onClick={() => scrollByCard(-1)}
        type="button"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <ul className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-1" ref={trackRef}>
        {items.map((item) => (
          <li className="w-[200px] shrink-0 snap-start" key={item.slug}>
            <Link className="group block" href={`/properties/${item.slug}`}>
              <span className="relative block overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt={item.title} className="h-28 w-full object-cover transition group-hover:scale-[1.03]" src={item.image} />
                <span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-card/95 text-danger">
                  <Heart className="h-3.5 w-3.5 fill-danger" />
                </span>
              </span>
              <span className="mt-2 block text-[12.5px] font-bold text-foreground">{item.title}</span>
              <span className="block text-[11px] text-muted">{item.location}</span>
              <span className="block text-[12.5px] font-extrabold text-primary">{item.price}</span>
            </Link>
          </li>
        ))}
      </ul>
      <button
        aria-label="Scroll favorites right"
        className="absolute -right-2 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-line bg-card shadow-card lg:grid"
        onClick={() => scrollByCard(1)}
        type="button"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  )
}
