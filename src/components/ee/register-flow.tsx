"use client"

import { useState } from "react"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import {
  ArrowRight,
  Briefcase,
  Building2,
  Check,
  Eye,
  EyeOff,
  House,
  KeyRound,
  Lock,
  ShieldCheck,
  UserRound,
} from "lucide-react"
import { useMarketplace } from "@/context/marketplace-context"
import { cn } from "@/lib/utils"

const roles = [
  { key: "owner", label: "Property Owner", desc: "List and manage my properties", icon: House, apiRole: "owner" as const },
  { key: "agent", label: "Agent", desc: "Represent properties (with owner approval)", icon: Briefcase, apiRole: "agent" as const },
  { key: "buyer", label: "Buyer", desc: "Find and buy properties", icon: UserRound, apiRole: "buyer" as const },
  { key: "tenant", label: "Tenant", desc: "Find and rent properties", icon: KeyRound, apiRole: "buyer" as const },
  { key: "developer", label: "Developer", desc: "Manage projects and units", icon: Building2, apiRole: "developer" as const },
]

const roleKeys = roles.map((item) => item.key) as [string, ...string[]]

const steps = ["Account Type", "Your Details", "Verification (MFA)", "Complete"]

const fieldClass =
  "h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13.5px] text-foreground outline-none transition placeholder:text-muted/70 focus:border-primary focus:ring-2 focus:ring-primary/10"

const registerSchema = z
  .object({
    role: z.string().refine((value) => roleKeys.includes(value), "Choose the account type you want to create."),
    accountType: z.enum(["individual", "company"]).default("individual"),
    companyName: z.string().trim().max(120).optional(),
    fullName: z
      .string()
      .trim()
      .refine((value) => value.split(/\s+/).filter(Boolean).length >= 2, "Enter your first and last name."),
    email: z
      .string()
      .trim()
      .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, "Enter a valid email address."),
    phone: z.string().trim().min(7, "Enter a valid phone number."),
    language: z.string().min(1, "Choose your account language."),
    password: z.string().min(6, "Password must be at least 6 characters."),
    confirm: z.string().min(1, "Confirm your password."),
    terms: z.boolean().refine((value) => value, "Please accept the Terms of Service and Privacy Policy."),
  })
  .refine((values) => values.password === values.confirm, {
    message: "Passwords do not match.",
    path: ["confirm"],
  })

type RegisterValues = z.infer<typeof registerSchema>

const otpSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code sent to your phone."),
})

type OtpValues = z.infer<typeof otpSchema>

export function RegisterFlow() {
  const { register } = useMarketplace()
  const [registered, setRegistered] = useState(false)
  const [mfaDone, setMfaDone] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState("")

  const {
    register: field,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "",
      accountType: "individual",
      companyName: "",
      fullName: "",
      email: "",
      phone: "",
      language: "English (EN)",
      password: "",
      confirm: "",
      terms: true,
    },
  })

  const role = watch("role")
  const accountType = watch("accountType")
  const isOwnerLike = role === "owner" || role === "developer"
  const isCompany = isOwnerLike && accountType === "company"
  const phone = watch("phone")
  const selectedRole = roles.find((item) => item.key === role)
  const step = mfaDone ? 4 : registered ? 3 : role ? 2 : 1

  const otpForm = useForm<OtpValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { code: "" },
  })

  const submit = async (values: RegisterValues) => {
    setServerError("")
    const apiRole = selectedRole?.apiRole
    if (!apiRole) {
      setServerError("Choose the account type you want to create.")
      return
    }
    const [firstName, ...rest] = values.fullName.trim().split(/\s+/)
    const referralCode = new URLSearchParams(window.location.search).get("ref") ?? undefined
    const companyName = (values.companyName ?? "").trim()
    if (isCompany && companyName.length < 2) {
      setServerError("Enter your company name (2–120 characters).")
      return
    }
    const result = await register({
      firstName,
      lastName: rest.join(" "),
      email: values.email.trim(),
      phone: values.phone.trim() || undefined,
      password: values.password,
      role: apiRole,
      accountType: isCompany ? "company" : "individual",
      companyName: isCompany ? companyName : undefined,
      referralCode: referralCode?.trim().toUpperCase() || undefined,
    })
    if (!result.ok) {
      setServerError(result.error ?? "Unable to create your account.")
      return
    }
    toast.success("Account created", { description: "Enter the 6-digit code we sent to your phone." })
    setRegistered(true)
  }

  const verify = () => {
    setMfaDone(true)
    toast.success("Phone verified", { description: "Your EthioEstate account is ready." })
  }

  return (
    <div className="rounded-3xl border border-line bg-card p-5 shadow-lift sm:p-7">
      <ol className="flex items-center gap-1 sm:gap-2">
        {steps.map((label, index) => {
          const number = index + 1
          const active = step === number
          const done = step > number
          return (
            <li className="flex flex-1 items-center gap-2" key={label}>
              <span
                className={cn(
                  "grid h-7 w-7 shrink-0 place-items-center rounded-full text-[12px] font-bold",
                  active ? "bg-primary text-cream" : done ? "bg-oksoft text-ok" : "bg-surface text-muted ring-1 ring-line"
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : number}
              </span>
              <span className={cn("hidden text-[11.5px] font-semibold sm:block", active ? "text-foreground" : "text-muted")}>
                {label}
              </span>
              {index < steps.length - 1 && <span className="h-px flex-1 bg-line" aria-hidden="true" />}
            </li>
          )
        })}
      </ol>

      {mfaDone ? (
        <div className="mt-8 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-oksoft text-ok">
            <Check className="h-8 w-8" />
          </span>
          <h1 className="mt-4 font-display text-[26px] font-extrabold">Welcome to EthioEstate</h1>
          <p className="mx-auto mt-2 max-w-sm text-[13.5px] leading-6 text-muted">
            Your {selectedRole?.label.toLowerCase()} account is ready. Add your KYC and Carta documents when you are ready
            to list or transact.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-[13.5px] font-bold text-cream" href="/dashboard/workspace">
              Go to my dashboard <ArrowRight className="h-4 w-4" />
            </Link>
            <Link className="inline-flex h-11 items-center rounded-xl border border-line px-5 text-[13.5px] font-bold" href="/search">
              Browse properties
            </Link>
          </div>
        </div>
      ) : registered ? (
        <form className="mt-7" noValidate onSubmit={otpForm.handleSubmit(verify)}>
          <h1 className="font-display text-[26px] font-extrabold">Verify your phone number</h1>
          <p className="mt-2 text-[13.5px] leading-6 text-muted">
            We sent a 6-digit code to {phone || "your phone"}. Two-factor authentication protects your listings, offers and
            payouts.
          </p>
          <label className="mt-5 block" htmlFor="register-otp">
            <span className="mb-1.5 block text-[12px] font-semibold">Verification code</span>
            <input
              aria-describedby={otpForm.formState.errors.code ? "register-otp-error" : undefined}
              onChange={(event) =>
                otpForm.setValue("code", event.target.value.replace(/\D/g, "").slice(0, 6), { shouldValidate: true })
              }
              value={otpForm.watch("code")}
              aria-invalid={otpForm.formState.errors.code ? true : undefined}
              autoComplete="one-time-code"
              className={cn(fieldClass, "text-center text-[18px] font-bold tracking-[0.5em]")}
              id="register-otp"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
            />
          </label>
          {otpForm.formState.errors.code && (
            <p className="mt-2 text-[12.5px] font-medium text-danger" id="register-otp-error" role="alert">
              {otpForm.formState.errors.code.message}
            </p>
          )}
          <button
            className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[14px] font-bold text-cream transition hover:bg-deep disabled:opacity-60"
            disabled={otpForm.formState.isSubmitting}
            type="submit"
          >
            <ShieldCheck className="h-4 w-4" /> Verify &amp; continue
          </button>
          <button
            className="mt-3 w-full text-center text-[12.5px] font-semibold text-primary hover:underline"
            onClick={() => toast.success("A new 6-digit code has been sent.")}
            type="button"
          >
            Resend code
          </button>
        </form>
      ) : (
        <form className="mt-6" noValidate onSubmit={handleSubmit(submit)}>
          <h1 className="font-display text-[28px] font-extrabold leading-tight">Get Started with EthioEstate</h1>
          <p className="mt-1.5 text-[13.5px] text-muted">Create an account in minutes and start your real estate journey.</p>

          <fieldset className="mt-6">
            <legend className="mb-2 text-[13px] font-bold">I want to join as</legend>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {roles.map(({ key, label, desc, icon: Icon }) => {
                const active = role === key
                return (
                  <button
                    aria-pressed={active}
                    className={cn(
                      "relative rounded-xl border px-3 py-3 text-center transition",
                      active
                        ? "border-primary bg-brandsoft shadow-[0_0_0_1px_rgba(20,82,60,0.4)]"
                        : "border-line bg-card hover:border-primary/40"
                    )}
                    key={key}
                    onClick={() => setValue("role", key, { shouldValidate: true })}
                    type="button"
                  >
                    {active && (
                      <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-primary text-cream">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    <Icon className={cn("mx-auto h-6 w-6", active ? "text-primary" : "text-golddeep")} />
                    <span className="mt-2 block text-[12.5px] font-bold text-foreground">{label}</span>
                    <span className="mt-0.5 block text-[10.5px] leading-4 text-muted">{desc}</span>
                  </button>
                )
              })}
            </div>
            {errors.role && <p className="mt-2 text-[12px] font-medium text-danger">{errors.role.message}</p>}
          </fieldset>

          {isOwnerLike && (
            <div className="mt-5 rounded-2xl border border-line bg-surface/50 p-4">
              <p className="text-[12px] font-semibold text-foreground">Owner account type</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {(
                  [
                    { key: "individual", label: "Individual owner" },
                    { key: "company", label: "Company owner" },
                  ] as const
                ).map((option) => (
                  <button
                    aria-pressed={accountType === option.key}
                    className={cn(
                      "h-9 rounded-full border px-4 text-[12.5px] font-semibold transition",
                      accountType === option.key
                        ? "border-primary bg-primary text-cream"
                        : "border-line bg-card text-foreground hover:border-primary/40",
                    )}
                    key={option.key}
                    onClick={() => setValue("accountType", option.key, { shouldValidate: true })}
                    type="button"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              {isCompany && (
                <div className="mt-3">
                  <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="register-company">
                    Company name <span className="text-danger">*</span>
                  </label>
                  <input
                    {...field("companyName")}
                    aria-invalid={errors.companyName ? true : undefined}
                    className={fieldClass}
                    id="register-company"
                    placeholder="Abay Real Estate PLC"
                  />
                  {errors.companyName && (
                    <p className="mt-1.5 text-[12px] font-medium text-danger">{errors.companyName.message}</p>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="register-name">
                Full Name <span className="text-danger">*</span>
              </label>
              <input
                {...field("fullName")}
                aria-invalid={errors.fullName ? true : undefined}
                autoComplete="name"
                className={fieldClass}
                id="register-name"
                placeholder="Eden Ibrahim"
              />
              {errors.fullName && <p className="mt-1.5 text-[12px] font-medium text-danger">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="register-email">
                Email Address <span className="text-danger">*</span>
              </label>
              <input
                {...field("email")}
                aria-invalid={errors.email ? true : undefined}
                autoComplete="email"
                className={fieldClass}
                id="register-email"
                inputMode="email"
                placeholder="eden@ethioestate.com"
              />
              {errors.email && <p className="mt-1.5 text-[12px] font-medium text-danger">{errors.email.message}</p>}
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="register-phone">
                Phone Number <span className="text-danger">*</span>
              </label>
              <input
                {...field("phone")}
                aria-invalid={errors.phone ? true : undefined}
                autoComplete="tel"
                className={fieldClass}
                id="register-phone"
                inputMode="tel"
                placeholder="+251 910 123 456"
              />
              {errors.phone && <p className="mt-1.5 text-[12px] font-medium text-danger">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="register-language">
                Account Language <span className="text-danger">*</span>
              </label>
              <select {...field("language")} className={fieldClass} id="register-language">
                <option>English (EN)</option>
                <option>አማርኛ (Amharic)</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="register-password">
                Password <span className="text-danger">*</span>
              </label>
              <span className="relative block">
                <input
                  {...field("password")}
                  aria-invalid={errors.password ? true : undefined}
                  autoComplete="new-password"
                  className={cn(fieldClass, "pr-10")}
                  id="register-password"
                  placeholder="••••••••"
                  type={showPassword ? "text" : "password"}
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
                  onClick={() => setShowPassword((value) => !value)}
                  type="button"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
              {errors.password && <p className="mt-1.5 text-[12px] font-medium text-danger">{errors.password.message}</p>}
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="register-confirm">
                Confirm Password <span className="text-danger">*</span>
              </label>
              <input
                {...field("confirm")}
                aria-invalid={errors.confirm ? true : undefined}
                autoComplete="new-password"
                className={fieldClass}
                id="register-confirm"
                placeholder="••••••••"
                type={showPassword ? "text" : "password"}
              />
              {errors.confirm && <p className="mt-1.5 text-[12px] font-medium text-danger">{errors.confirm.message}</p>}
            </div>
          </div>

          <label className="mt-4 flex items-start gap-2.5 text-[12.5px] text-foreground/80" htmlFor="register-terms">
            <input
              {...field("terms")}
              className="mt-0.5 h-4 w-4 rounded border-line accent-[#14523c]"
              id="register-terms"
              type="checkbox"
            />
            <span>
              I agree to the <Link className="font-semibold text-primary underline" href="/register">Terms of Service</Link> and{" "}
              <Link className="font-semibold text-primary underline" href="/register">Privacy Policy</Link>
            </span>
            <span className="ml-auto hidden items-center gap-1.5 text-[11.5px] text-muted sm:inline-flex">
              <Lock className="h-3.5 w-3.5" /> Your data is encrypted and secure
            </span>
          </label>
          {errors.terms && <p className="mt-1.5 text-[12px] font-medium text-danger">{errors.terms.message}</p>}

          {serverError && (
            <p className="mt-3 rounded-lg bg-dangersoft px-3 py-2 text-[12.5px] font-medium text-danger" role="alert">
              {serverError}
            </p>
          )}

          <button
            className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[14px] font-bold text-cream transition hover:bg-deep disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Creating your account…" : `Create ${selectedRole ? selectedRole.label : "Account"}`}
            {!isSubmitting && <ArrowRight className="h-4 w-4" />}
          </button>
          <p className="mt-4 text-center text-[12.5px] text-muted">
            Already have an account?{" "}
            <Link className="font-bold text-primary hover:underline" href="/login">
              Log In
            </Link>
          </p>
        </form>
      )}
    </div>
  )
}
