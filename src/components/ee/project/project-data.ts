import {
  Car,
  Dumbbell,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trees,
  Waves,
  Zap,
} from "lucide-react"

export const milestones = [
  { label: "Design Completed", value: "Complete", done: true, active: false },
  { label: "Foundation", value: "100%", done: true, active: false },
  { label: "Structure", value: "60% (Active)", done: true, active: true },
  { label: "Finishing", value: "0%", done: false, active: false },
  { label: "Handover", value: "Q2 2028", done: false, active: false },
]

export const inventory = [
  { floor: "18F", one: "–", two: 2, three: 1, status: "Available" },
  { floor: "17F", one: 1, two: 3, three: 2, status: "Available" },
  { floor: "16F", one: 2, two: 4, three: 2, status: "Available" },
  { floor: "15F", one: "–", two: 1, three: "–", status: "Reserved" },
  { floor: "14F", one: 1, two: 2, three: 1, status: "Available" },
]

export const unitPlans = [
  { label: "All", value: "all" },
  { label: "1 Bed", value: "1" },
  { label: "2 Beds", value: "2" },
  { label: "3 Beds", value: "3" },
  { label: "Penthouse", value: "penthouse" },
]

export const amenities = [
  { icon: Waves, label: "Swimming Pool" },
  { icon: Dumbbell, label: "Gym & Fitness" },
  { icon: Sparkles, label: "Kids' Play Area" },
  { icon: ShoppingBag, label: "Retail & Café" },
  { icon: ShieldCheck, label: "24/7 Security & CCTV" },
  { icon: Zap, label: "Backup Power & Water" },
  { icon: Trees, label: "Landscaped Green Area" },
  { icon: Car, label: "Parking" },
]

export const verification = [
  "Commercial Registration",
  "Tax Compliance (VAT/TIN)",
  "Title / Land (Carta)",
  "Project Permit",
]

export const unitPrice = 18_500_000
