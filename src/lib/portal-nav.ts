import {
  BadgeCheck,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  Clock,
  CreditCard,
  Crown,
  FileSignature,
  FileText,
  Flag,
  Handshake,
  Heart,
  Home,
  House,
  KeyRound,
  Landmark,
  LayoutDashboard,
  Map,
  MapPin,
  Megaphone,
  MessageSquare,
  PlusSquare,
  Radio,
  RefreshCw,
  Rocket,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react"

export type PortalKey = "owner" | "agent" | "admin" | "agency" | "customer" | "tenant"

export interface NavLeaf {
  label: string
  href: string
  icon: LucideIcon
  badge?: string | number
}

export interface NavBranch {
  label: string
  icon: LucideIcon
  href?: string
  children: NavLeaf[]
}

export type NavEntry = NavLeaf | NavBranch

export interface NavGroup {
  label: string
  items: NavEntry[]
}

export function isBranch(entry: NavEntry): entry is NavBranch {
  return "children" in entry
}

export const PORTAL_LABELS: Record<PortalKey, string> = {
  owner: "Property Owner",
  agent: "Agent Workspace",
  admin: "Administration",
  agency: "Agency Workspace",
  customer: "Customer Portal",
  tenant: "Tenant Portal",
}

/** Dictionary key for a portal navigation, group, role or badge label. */
export function navKey(label: string): string {
  return (
    "pn" +
    label
      .replace(/&/g, " And ")
      .split(/[^A-Za-z0-9]+/)
      .filter(Boolean)
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join("")
  )
}

const owner: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/owner", icon: House }],
  },
  {
    label: "Portfolio",
    items: [
      {
        label: "Properties",
        icon: Building2,
        href: "/owner/properties",
        children: [
          { label: "Property Management", href: "/owner/properties", icon: Building2 },
          { label: "Add Property", href: "/owner/add-property", icon: PlusSquare },
          { label: "Approvals", href: "/owner/approvals", icon: ClipboardList, badge: 2 },
        ],
      },
      { label: "Agents & Permissions", href: "/owner/agents", icon: Users, badge: 3 },
      { label: "Timed Dispatch", href: "/owner/dispatch", icon: RefreshCw },
      { label: "KYC & Verification", href: "/owner/verification", icon: BadgeCheck, badge: "100%" },
      { label: "Intelligence & Analytics", href: "/owner/intelligence", icon: BarChart3 },
      { label: "Security & Backup", href: "/owner/security", icon: ShieldCheck },
    ],
  },
  {
    label: "Finance & Rentals",
    items: [
      {
        label: "Finance Hub",
        icon: Wallet,
        href: "/owner/finance",
        children: [
          { label: "Finance Overview", href: "/owner/finance", icon: LayoutDashboard },
          { label: "Offers & Negotiation", href: "/owner/finance/offers", icon: KeyRound },
          { label: "Reservations & Wallet", href: "/owner/finance/reservations", icon: Wallet, badge: 1 },
          { label: "Payments", href: "/owner/finance/payments", icon: CreditCard },
          { label: "Payouts", href: "/owner/finance/payouts", icon: Landmark },
          { label: "Leases & Rentals", href: "/owner/finance/leases", icon: RefreshCw, badge: 3 },
          { label: "Transactions", href: "/owner/finance/transactions", icon: FileText },
        ],
      },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Messages", href: "/owner/messages", icon: MessageSquare },
      { label: "Settings", href: "/owner/settings", icon: Settings },
    ],
  },
]

const agent: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/agent", icon: House }],
  },
  {
    label: "Operations",
    items: [
      { label: "Agent Applications", href: "/agent/applications", icon: UserRound, badge: 7 },
      { label: "Owner Approvals", href: "/agent/approvals", icon: UserCheck, badge: 5 },
      { label: "Collaborations", href: "/agent/collaborations", icon: Handshake, badge: 14 },
      { label: "Dispatch & Field", href: "/agent/dispatch", icon: Radio },
      { label: "Agent Availability", href: "/agent/availability", icon: MapPin },
    ],
  },
  {
    label: "Sales & CRM",
    items: [
      {
        label: "Leads & Pipeline",
        icon: Users,
        href: "/agent/leads",
        children: [
          { label: "Leads & CRM", href: "/agent/leads", icon: Users, badge: 24 },
          { label: "Viewings & Appointments", href: "/agent/viewings", icon: CalendarDays, badge: 3 },
          { label: "Offers & Negotiation", href: "/agent/offers", icon: Flag, badge: 2 },
        ],
      },
      { label: "My Listings", href: "/agent/properties", icon: Building2, badge: 12 },
    ],
  },
  {
    label: "Finance",
    items: [
      {
        label: "Finance & Rentals",
        icon: Wallet,
        href: "/agent/finance",
        children: [
          { label: "Finance Overview", href: "/agent/finance", icon: LayoutDashboard },
          { label: "Commissions", href: "/agent/finance/commissions", icon: Handshake },
          { label: "Referrals", href: "/agent/finance/referrals", icon: TrendingUp },
          { label: "Reservations & Wallet", href: "/agent/finance/reservations", icon: Wallet },
          { label: "Leases & Rentals", href: "/agent/finance/leases", icon: KeyRound, badge: 12 },
          { label: "Payment Schedules", href: "/agent/finance/payments", icon: CalendarClock },
        ],
      },
    ],
  },
  {
    label: "Growth",
    items: [
      { label: "Subscription & Boosts", href: "/agent/subscription", icon: Crown },
      { label: "Lead Credits", href: "/agent/credits", icon: Star },
      { label: "Reports & Analytics", href: "/agent/reports", icon: BarChart3 },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Messages", href: "/agent/messages", icon: MessageSquare },
      { label: "Settings", href: "/agent/settings", icon: Settings },
    ],
  },
]

const admin: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/admin", icon: House }],
  },
  {
    label: "Marketplace",
    items: [
      { label: "All Listings", href: "/admin/listings", icon: Building2 },
      { label: "Property Moderation", href: "/admin/moderation", icon: BadgeCheck, badge: 24 },
      { label: "Review Moderation", href: "/admin/reviews", icon: Flag },
      { label: "Identity & Approvals", href: "/admin/approvals", icon: UserCheck, badge: 7 },
      { label: "Developers & Projects", href: "/admin/developers", icon: Briefcase },
    ],
  },
  {
    label: "People",
    items: [
      { label: "Customers", href: "/admin/customers", icon: UserRound },
      { label: "Property Owners", href: "/admin/owners", icon: Users },
      { label: "Agents & Brokers", href: "/admin/agents", icon: BadgeCheck },
      { label: "Real Estate Agencies", href: "/admin/agencies", icon: Building2 },
    ],
  },
  {
    label: "Transactions",
    items: [
      { label: "Leads & CRM", href: "/admin/leads", icon: Flag, badge: 28 },
      { label: "Appointments & Viewings", href: "/admin/appointments", icon: CalendarDays },
      { label: "Offers & Reservations", href: "/admin/offers", icon: Handshake, badge: 6 },
      { label: "Contracts & E-Signatures", href: "/admin/contracts", icon: FileSignature },
      { label: "Payments & Wallet", href: "/admin/payments", icon: Wallet },
      { label: "Commissions & Referrals", href: "/admin/commissions", icon: CreditCard },
      { label: "Rentals & Leases", href: "/admin/rentals", icon: KeyRound },
      { label: "Subscriptions & Plans", href: "/admin/subscriptions", icon: Crown },
    ],
  },
  {
    label: "Communications",
    items: [
      { label: "Messages", href: "/admin/messages", icon: MessageSquare },
      { label: "Notifications", href: "/admin/notifications", icon: Bell },
    ],
  },
  {
    label: "Insights & System",
    items: [
      { label: "Reports & Analytics", href: "/admin/reports", icon: BarChart3 },
      { label: "Security & Roles", href: "/admin/security", icon: ShieldCheck },
      { label: "System Settings", href: "/admin/settings", icon: Settings },
    ],
  },
]

const agency: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/agency", icon: House }],
  },
  {
    label: "Monetization",
    items: [
      { label: "Plans & Billing", href: "/agency/plans", icon: Crown },
      { label: "Property Boosts", href: "/agency/boosts", icon: Rocket },
      { label: "Lead Credits", href: "/agency/credits", icon: Star },
    ],
  },
  {
    label: "Team & Clients",
    items: [
      { label: "Agents & Brokers", href: "/agency/agents", icon: Users },
      { label: "My Listings", href: "/agency/properties", icon: Building2 },
      { label: "Leads & CRM", href: "/agency/leads", icon: Flag, badge: 24 },
      { label: "Live Co-Touring", href: "/agency/cotour", icon: Sparkles },
    ],
  },
  {
    label: "Insights",
    items: [
      { label: "Reports & Analytics", href: "/agency/reports", icon: BarChart3 },
      { label: "Reviews & Ratings", href: "/agency/reviews", icon: Star },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Messages", href: "/agency/messages", icon: MessageSquare },
      { label: "Settings", href: "/agency/settings", icon: Settings },
    ],
  },
]

const customer: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/customer", icon: House }],
  },
  {
    label: "Discover",
    items: [
      { label: "Map Search", href: "/map", icon: Map },
      { label: "Favorites", href: "/customer/favorites", icon: Heart, badge: 12 },
      { label: "Messages & Inquiries", href: "/messages", icon: MessageSquare },
    ],
  },
  {
    label: "My Activity",
    items: [
      { label: "My Leads", href: "/customer/leads", icon: Users, badge: 6 },
      { label: "Viewings & Appointments", href: "/customer/viewings", icon: CalendarDays, badge: 3 },
      { label: "Offers & Negotiation", href: "/customer/offers", icon: Handshake, badge: 2 },
      { label: "Reservations", href: "/customer/reservations", icon: CreditCard, badge: 1 },
      { label: "Contracts & E-Signatures", href: "/customer/contracts", icon: FileSignature },
      { label: "Transactions", href: "/customer/transactions", icon: Wallet },
    ],
  },
  {
    label: "Engagement",
    items: [
      { label: "Live Video Co-Touring", href: "/customer/cotour", icon: Sparkles },
      { label: "Notifications", href: "/customer/notifications", icon: Bell, badge: 8 },
      { label: "Reviews & Ratings", href: "/customer/reviews", icon: Star },
    ],
  },
  {
    label: "Account",
    items: [{ label: "Settings", href: "/customer/settings", icon: Settings }],
  },
]

const tenant: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Lease Dashboard", href: "/tenant", icon: House }],
  },
  {
    label: "Lease",
    items: [
      { label: "My Lease", href: "/tenant/lease", icon: FileText },
      { label: "Rent Payments", href: "/tenant/payments", icon: Wallet, badge: 1 },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Messages & Landlord", href: "/tenant/messages", icon: MessageSquare },
      { label: "Market Intelligence", href: "/tenant/market-intelligence", icon: TrendingUp },
      { label: "Settings", href: "/tenant/settings", icon: Settings },
    ],
  },
]

export const PORTAL_NAV: Record<PortalKey, NavGroup[]> = { owner, agent, admin, agency, customer, tenant }

function flatten(portal: PortalKey): NavLeaf[] {
  return PORTAL_NAV[portal].flatMap((group) =>
    group.items.flatMap((item) => (isBranch(item) ? item.children : [item]))
  )
}

function matches(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function findActiveLeaf(portal: PortalKey, pathname: string): NavLeaf | undefined {
  const leaves = flatten(portal).filter((leaf) => matches(pathname, leaf.href))
  if (leaves.length === 0) return undefined
  return leaves.reduce((best, leaf) => (leaf.href.length > best.href.length ? leaf : best))
}

export interface Crumb {
  label: string
  href?: string
}

export function buildTrail(portal: PortalKey, pathname: string, extra?: Crumb[]): Crumb[] {
  const trail: Crumb[] = [{ label: PORTAL_LABELS[portal], href: `/${portal}` }]

  let best: { leaf: NavLeaf; branch?: NavBranch } | undefined
  for (const group of PORTAL_NAV[portal]) {
    for (const item of group.items) {
      if (isBranch(item)) {
        for (const child of item.children) {
          if (matches(pathname, child.href) && (!best || child.href.length > best.leaf.href.length)) {
            best = { leaf: child, branch: item }
          }
        }
      } else if (matches(pathname, item.href) && (!best || item.href.length > best.leaf.href.length)) {
        best = { leaf: item }
      }
    }
  }

  if (best) {
    if (best.branch && best.branch.href && best.branch.href !== best.leaf.href) {
      trail.push({ label: best.branch.label, href: best.branch.href })
    }
    trail.push({ label: best.leaf.label, href: best.leaf.href })
  }
  if (extra) trail.push(...extra)
  return trail
}

// Public marketplace navigation trail, used for the directory and map pages.
export const PUBLIC_TRAIL: Record<string, Crumb> = {
  "/map": { label: "Map Search" },
  "/search": { label: "Property Search" },
  "/properties": { label: "Property Details" },
  "/agents": { label: "Agents & Brokers" },
  "/agencies": { label: "Real Estate Agencies" },
  "/developers": { label: "Developers & Projects" },
  "/owners": { label: "Property Owners" },
  "/projects": { label: "Off-Plan Projects" },
}
