"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { ArrowRight, Check, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from "lucide-react"
import { useMarketplace } from "@/context/marketplace-context"
import { useTranslation } from "@/i18n-context"
import { DEMO_ACCOUNTS } from "@/lib/constants"
import { cn } from "@/lib/utils"

const fieldClass =
  "h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13.5px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"

const roleKeys: Record<string, string> = {
  buyer: "roleBuyer",
  owner: "roleOwner",
  agent: "roleAgent",
  developer: "roleDeveloper",
  admin: "roleAdmin",
}

const createLoginSchema = (t: (key: string) => string) =>
  z.object({
    email: z
      .string()
      .trim()
      .min(1, t("loginEmailRequired"))
      .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, t("loginEmailInvalid")),
    password: z.string().min(1, t("loginPasswordRequired")),
    remember: z.boolean(),
  })

type LoginValues = z.infer<ReturnType<typeof createLoginSchema>>

export function LoginFlow() {
  const { login } = useMarketplace()
  const { t } = useTranslation()
  const router = useRouter()
  const loginSchema = useMemo(() => createLoginSchema(t), [t])
  const [showPassword, setShowPassword] = useState(false)
  const [serverError, setServerError] = useState("")
  const [mfaRequired, setMfaRequired] = useState(false)
  const [mfaCode, setMfaCode] = useState("")
  const [nextPath, setNextPath] = useState("/")

  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("next")
    if (raw && raw.startsWith("/") && !raw.startsWith("//")) setNextPath(raw)
  }, [])

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  })

  const email = watch("email")

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setValue("email", demoEmail, { shouldValidate: true })
    setValue("password", demoPassword, { shouldValidate: true })
    setServerError("")
    clearErrors()
  }

  const finishSignIn = () => {
    toast.success(t("loginSignedIn"), { description: t("loginSignedInDesc") })
    const requestedPath = new URLSearchParams(window.location.search).get("next")
    const safePath = requestedPath?.startsWith("/") && !requestedPath.startsWith("//")
      ? requestedPath
      : "/"
    router.replace(safePath)
    router.refresh()
  }

  const onSubmit = async (values: LoginValues) => {
    setServerError("")
    if (mfaRequired && !mfaCode.trim()) {
      setServerError(t("loginMfaRequired"))
      return
    }
    const result = await login(values.email.trim(), values.password, mfaRequired ? mfaCode.trim() : undefined)
    if (result.mfaRequired && !mfaRequired) {
      setMfaRequired(true)
      return
    }
    if (!result.ok) {
      setServerError(result.error || t("loginGenericError"))
      return
    }
    finishSignIn()
  }

  return (
    <div className="rounded-3xl border border-line/70 bg-card/85 p-6 shadow-card backdrop-blur-xl sm:p-8">
      <h1 className="font-display text-[30px] font-extrabold leading-tight tracking-[-0.035em]">{t("loginWelcome")}</h1>
      <p className="mt-1.5 text-[13.5px] text-muted">{t("loginSubtitle")}</p>

      <form className="mt-6" noValidate onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label className="mb-1.5 block text-[12px] font-semibold" htmlFor="login-email">
            {t("loginEmailLabel")} <span className="text-danger">*</span>
          </label>
          <input
            {...register("email")}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            aria-invalid={errors.email ? true : undefined}
            autoComplete="email"
            className={fieldClass}
            id="login-email"
            inputMode="email"
            placeholder="eden@ethioestate.com"
          />
          {errors.email && (
            <p className="mt-1.5 text-[12px] font-medium text-danger" id="login-email-error">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="mt-4">
          <label className="mb-1.5 block text-[12px] font-semibold" htmlFor="login-password">
            {t("loginPasswordLabel")} <span className="text-danger">*</span>
          </label>
          <span className="relative block">
            <input
              {...register("password")}
              aria-describedby={errors.password ? "login-password-error" : undefined}
              aria-invalid={errors.password ? true : undefined}
              autoComplete="current-password"
              className={cn(fieldClass, "pr-10")}
              id="login-password"
              placeholder="••••••••"
              type={showPassword ? "text" : "password"}
            />
            <button
              aria-label={showPassword ? t("loginHidePassword") : t("loginShowPassword")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
              onClick={() => setShowPassword((value) => !value)}
              type="button"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </span>
          {errors.password && (
            <p className="mt-1.5 text-[12px] font-medium text-danger" id="login-password-error">
              {errors.password.message}
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-[12.5px] text-foreground/80" htmlFor="login-remember">
            <input
              {...register("remember")}
              className="h-4 w-4 rounded border-line accent-[#14523c]"
              id="login-remember"
              type="checkbox"
            />
            {t("loginRemember")}
          </label>
          <Link className="text-[12.5px] font-semibold text-primary hover:underline" href="/forgot-password">
            {t("loginForgot")}
          </Link>
        </div>

        {mfaRequired && (
          <div className="mt-4 rounded-xl border border-primary/25 bg-brandsoft/50 p-3">
            <label className="mb-1.5 block text-[12px] font-semibold" htmlFor="login-mfa">
              {t("loginMfaLabel")}
            </label>
            <input
              aria-describedby="login-mfa-hint"
              autoComplete="one-time-code"
              className={fieldClass}
              id="login-mfa"
              inputMode="numeric"
              maxLength={10}
              onChange={(event) => setMfaCode(event.target.value)}
              placeholder={t("loginMfaPlaceholder")}
              value={mfaCode}
            />
            <p className="mt-1.5 text-[11.5px] text-muted" id="login-mfa-hint">
              {t("loginMfaHint")}
            </p>
          </div>
        )}

        {serverError && (
          <p className="mt-4 rounded-lg bg-dangersoft px-3 py-2 text-[12.5px] font-medium text-danger" role="alert">
            {serverError}
          </p>
        )}

        <button
          className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[14px] font-bold text-cream transition hover:bg-deep disabled:cursor-wait disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? t("loginSigningIn") : mfaRequired ? t("loginVerifySignIn") : t("signIn")}{" "}
          {!isSubmitting && <ArrowRight className="h-4 w-4" />}
        </button>

        <p className="mt-4 text-center text-[12.5px] text-muted">
          {t("loginNewHere")}{" "}
          <Link className="font-bold text-primary hover:underline" href={nextPath === "/" ? "/register" : `/register?next=${encodeURIComponent(nextPath)}`}>
            {t("loginCreateAccount")}
          </Link>
        </p>
      </form>

      <div className="mt-6 border-t border-line pt-5">
        <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-wide text-muted">
          <KeyRound className="h-3.5 w-3.5" /> {t("loginDemoTitle")}
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {DEMO_ACCOUNTS.map((account) => {
            const selected = email === account.email
            return (
              <button
                aria-pressed={selected}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition",
                  selected ? "border-primary bg-brandsoft" : "border-line bg-card hover:border-primary/40"
                )}
                key={account.role}
                onClick={() => fillDemo(account.email, account.password)}
                type="button"
              >
                <span className="min-w-0">
                  <span className="block text-[12px] font-bold text-foreground">
                    {roleKeys[account.role] ? t(roleKeys[account.role]) : account.role}
                  </span>
                  <span className="block truncate text-[11px] text-muted">{account.email}</span>
                </span>
                {selected && <Check className="h-4 w-4 shrink-0 text-primary" />}
              </button>
            )
          })}
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
          <Lock className="h-3.5 w-3.5" /> {t("loginDemoPassword")} <span className="font-semibold text-foreground">demo123</span>
        </p>
      </div>

      <p className="mt-5 flex items-start gap-2 rounded-xl bg-surface px-3 py-2.5 text-[11.5px] leading-5 text-muted">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        {t("loginSecurityNote")}
      </p>
    </div>
  )
}
