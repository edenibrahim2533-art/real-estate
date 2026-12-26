import { describe, expect, it } from "vitest"
import { parseMediaInput } from "@/lib/property-media"

describe("listing media validation", () => {
  it("accepts uploaded panoramas and a video walkthrough", () => {
    const result = parseMediaInput({
      panoramas: [
        { id: "pano-1", label: "Living room", image: "/api/uploads/uploads/u1/pano.jpg", hotspots: [] },
      ],
      video: {
        poster: "/api/uploads/uploads/u1/poster.jpg",
        durationSeconds: 42,
        qualities: [{ label: "720p", src: "/api/uploads/uploads/u1/tour.mp4", height: 720, sizeMb: 8.4 }],
      },
    })
    expect(result.error).toBeUndefined()
    expect(result.media?.panoramas).toHaveLength(1)
    expect(result.media?.video?.qualities[0].src).toContain("tour.mp4")
  })

  it("treats null as clearing media", () => {
    expect(parseMediaInput(null)).toEqual({ media: null })
  })

  it("rejects malformed media containers and oversized payloads", () => {
    expect(parseMediaInput("nope").error).toBeDefined()
    expect(parseMediaInput([]).error).toBeDefined()
    expect(parseMediaInput({ panoramas: [], padding: "x".repeat(210_000) }).error).toBe(
      "Listing media is too large.",
    )
  })

  it("validates panorama counts and image sources", () => {
    expect(parseMediaInput({ panoramas: [{ id: "a", label: "A", image: "javascript:alert(1)" }] }).error).toBe(
      "Each panorama needs a valid image source.",
    )
    const tooMany = Array.from({ length: 13 }, (_, index) => ({
      id: `p${index}`,
      label: `Scene ${index}`,
      image: `/api/uploads/p${index}.jpg`,
      hotspots: [],
    }))
    expect(parseMediaInput({ panoramas: tooMany }).error).toBe("Up to 12 360° panoramas are supported.")
  })

  it("requires a poster and at least one stream for videos", () => {
    expect(parseMediaInput({ video: { poster: "/api/uploads/poster.jpg", qualities: [] } }).error).toBe(
      "The property tour video needs a poster and at least one quality stream.",
    )
    expect(
      parseMediaInput({
        video: {
          poster: "/api/uploads/poster.jpg",
          durationSeconds: 10,
          qualities: [{ label: "SD", src: "data:text/html,hi", height: 480, sizeMb: 1 }],
        },
      }).error,
    ).toBe("Each video quality needs a valid stream source.")
  })
})
