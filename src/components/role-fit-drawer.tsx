import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ExternalLink,
  FileText,
  Info,
  Loader2,
  Mail,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { CONTACT_EMAIL, LINKEDIN_URL } from "@/components/contact-section"
import { cn } from "@/lib/utils"
import {
  CASE_META,
  PRESET_IDS,
  ROLE_FIT_PRESETS,
  type FitLevel,
  type PresetId,
  type RoleFitResult,
} from "@/lib/role-fit"
import {
  extractTextFromJobFile,
  FileExtractError,
  MAX_JOB_CHARS,
  MIN_JOB_CHARS,
  type ExtractedJobFile,
} from "@/lib/extract-job-file"

const FIT_BADGE_STYLES: Record<FitLevel, string> = {
  high: "bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800",
  partial: "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800",
  low: "bg-zinc-200 text-zinc-900 border-zinc-300 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700",
}

function FitIcon({ fit }: { fit: FitLevel }) {
  if (fit === "high") return <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
  if (fit === "partial") return <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
  return <Info className="h-3.5 w-3.5" aria-hidden="true" />
}

export function RoleFitDrawer() {
  const { t, i18n } = useTranslation()
  const lang: "es" | "en" = i18n.resolvedLanguage?.startsWith("en") ? "en" : "es"

  const [open, setOpen] = useState(false)
  const [activePreset, setActivePreset] = useState<PresetId | null>(null)
  const [jobDescription, setJobDescription] = useState("")
  const [result, setResult] = useState<RoleFitResult | null>(null)
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [readingFile, setReadingFile] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<Omit<ExtractedJobFile, "text"> | null>(null)
  const [errorKey, setErrorKey] = useState<string | null>(null)

  const resultRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cacheRef = useRef<Map<string, RoleFitResult>>(new Map())

  const trimmedInput = jobDescription.trim()
  const currentKey = trimmedInput.length > 0 ? `${lang}:${trimmedInput}` : null
  const isAlreadyEvaluated =
    result?.source === "ai" && currentKey !== null && lastEvaluatedKey === currentKey

  // Keep preset output synchronized if the visitor switches ES/EN while open
  useEffect(() => {
    if (activePreset) {
      setResult(ROLE_FIT_PRESETS[lang][activePreset])
    }
  }, [lang, activePreset])

  const scrollToResult = () => {
    requestAnimationFrame(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
    })
  }

  const handleSelectPreset = (presetId: PresetId) => {
    setErrorKey(null)
    setActivePreset(presetId)
    setResult(ROLE_FIT_PRESETS[lang][presetId])
    scrollToResult()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isAlreadyEvaluated) return
    if (trimmedInput.length < MIN_JOB_CHARS) {
      setErrorKey("role_fit.errors.too_short")
      return
    }

    const cacheKey = `${lang}:${trimmedInput}`
    const cached = cacheRef.current.get(cacheKey)
    if (cached) {
      setErrorKey(null)
      setActivePreset(null)
      setResult(cached)
      setLastEvaluatedKey(cacheKey)
      scrollToResult()
      return
    }

    setLoading(true)
    setErrorKey(null)
    setActivePreset(null)

    try {
      const response = await fetch("/api/role-fit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription: trimmedInput, lang }),
      })

      if (!response.ok) {
        let code = ""
        try {
          const errBody = (await response.json()) as { error?: string }
          code = errBody.error ?? ""
        } catch {
          // Non-JSON response (e.g., local Vite dev server without Vercel API)
        }

        if (response.status === 429 && code === "RATE_LIMITED") {
          setErrorKey("role_fit.errors.rate_limited")
        } else if (response.status === 429 || code === "QUOTA_EXCEEDED") {
          setErrorKey("role_fit.errors.quota_exceeded")
        } else if (response.status === 503 || response.status === 404 || code === "MISSING_API_KEY") {
          setErrorKey("role_fit.errors.unavailable")
        } else {
          setErrorKey("role_fit.errors.generic")
        }
        return
      }

      const data = (await response.json()) as RoleFitResult
      if (cacheRef.current.size >= 20) {
        const oldest = cacheRef.current.keys().next().value
        if (oldest) cacheRef.current.delete(oldest)
      }
      cacheRef.current.set(cacheKey, data)
      setResult(data)
      setLastEvaluatedKey(cacheKey)
      scrollToResult()
    } catch {
      setErrorKey("role_fit.errors.generic")
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return
    setReadingFile(true)
    setErrorKey(null)
    try {
      const extracted = await extractTextFromJobFile(file)
      setJobDescription(extracted.text)
      setUploadedFile({
        fileName: extracted.fileName,
        truncated: extracted.truncated,
        truncatedByPages: extracted.truncatedByPages,
        pagesRead: extracted.pagesRead,
      })
      textareaRef.current?.focus()
    } catch (err) {
      if (err instanceof FileExtractError) {
        setErrorKey(`role_fit.errors.${err.code}`)
      } else {
        setErrorKey("role_fit.errors.file_read_error")
      }
    } finally {
      setReadingFile(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleClearInput = () => {
    setJobDescription("")
    setUploadedFile(null)
    setErrorKey(null)
    textareaRef.current?.focus()
  }

  const handleReset = () => {
    setActivePreset(null)
    setJobDescription("")
    setUploadedFile(null)
    setResult(null)
    setLastEvaluatedKey(null)
    setErrorKey(null)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className={cn(
          buttonVariants({ variant: "default", size: "lg" }),
          "fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 h-11 rounded-full px-4 gap-2 shadow-xl hover:opacity-95"
        )}
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        {t("home.hero.fit_button")}
      </SheetTrigger>

      <SheetContent
        side="right"
        closeLabel={t("a11y.close")}
        className="data-[side=right]:w-full data-[side=right]:sm:w-[92vw] data-[side=right]:sm:max-w-xl p-0 gap-0 bg-popover text-popover-foreground overflow-clip"
      >
        <SheetHeader className="border-b border-border px-6 py-5 pr-12 bg-popover shrink-0">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-primary mb-1">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {t("role_fit.eyebrow")}
          </div>
          <SheetTitle className="text-xl font-bold tracking-tight">
            {t("role_fit.title")}
          </SheetTitle>
          <SheetDescription className="text-sm leading-relaxed">
            {t("role_fit.subtitle")}
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Quick 1-click presets (0 tokens, instant) */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t("role_fit.presets_label")}
            </p>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t("role_fit.presets_label")}>
              {PRESET_IDS.map((presetId) => {
                const isSelected = activePreset === presetId
                return (
                  <button
                    key={presetId}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectPreset(presetId)}
                    className={cn(
                      "inline-flex items-center rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:bg-muted"
                    )}
                  >
                    {t(`role_fit.presets.${presetId}`)}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Divider */}
          <div className="relative flex items-center" aria-hidden="true">
            <div className="flex-1 border-t border-border" />
            <span className="px-3 text-xs text-muted-foreground">{t("role_fit.or_divider")}</span>
            <div className="flex-1 border-t border-border" />
          </div>

          {/* Custom Job Description form (Gemini AI) */}
          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="role-fit-input" className="text-sm font-medium text-foreground">
                {t("role_fit.input_label")}
              </label>
              <div className="flex items-center gap-2.5">
                {jobDescription.length > 0 && (
                  <>
                    <span className="text-xs font-mono text-muted-foreground">
                      {jobDescription.length}/{MAX_JOB_CHARS}
                    </span>
                    <button
                      type="button"
                      onClick={handleClearInput}
                      aria-label={t("role_fit.clear_input_label")}
                      className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline transition-colors"
                    >
                      {t("role_fit.reset")}
                    </button>
                  </>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.md,.txt,application/pdf,text/markdown,text/plain"
                  className="sr-only"
                  aria-label={t("role_fit.upload_button")}
                  onChange={(e) => void handleFileSelected(e.target.files?.[0])}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  disabled={readingFile || loading}
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-1.5 border-border bg-card hover:bg-muted"
                >
                  {readingFile ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                      {t("role_fit.upload_reading")}
                    </>
                  ) : (
                    <>
                      <Upload className="h-3 w-3" aria-hidden="true" />
                      {t("role_fit.upload_button")}
                    </>
                  )}
                </Button>
              </div>
            </div>

            {uploadedFile && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border border-border bg-muted px-3 py-1.5 text-xs text-muted-foreground">
                <FileText className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span className="font-medium text-foreground truncate max-w-[260px]">
                  {t("role_fit.upload_loaded", { name: uploadedFile.fileName })}
                </span>
                {uploadedFile.truncatedByPages ? (
                  <span>· {t("role_fit.upload_truncated_pages", { pages: uploadedFile.pagesRead })}</span>
                ) : uploadedFile.truncated ? (
                  <span>· {t("role_fit.upload_truncated")}</span>
                ) : null}
              </div>
            )}

            <textarea
              ref={textareaRef}
              id="role-fit-input"
              rows={4}
              maxLength={MAX_JOB_CHARS}
              value={jobDescription}
              onChange={(e) => {
                setJobDescription(e.target.value)
                if (uploadedFile && e.target.value.length === 0) setUploadedFile(null)
                if (errorKey) setErrorKey(null)
              }}
              placeholder={t("role_fit.input_placeholder")}
              aria-describedby="role-fit-hint"
              aria-invalid={errorKey ? "true" : undefined}
              className="w-full resize-y rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p id="role-fit-hint" className="text-xs text-muted-foreground">
                {t("role_fit.privacy_note")}
              </p>
              <Button
                type="submit"
                size="default"
                disabled={loading || readingFile || trimmedInput.length === 0 || isAlreadyEvaluated}
                className="w-full sm:w-auto shrink-0 gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    {t("role_fit.analyzing")}
                  </>
                ) : isAlreadyEvaluated ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    {t("role_fit.evaluated")}
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    {t("role_fit.submit")}
                  </>
                )}
              </Button>
            </div>

            {errorKey && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <p>{t(errorKey)}</p>
              </div>
            )}
          </form>

          {/* Structured Result */}
          <div ref={resultRef} aria-live="polite" aria-atomic="true">
            {result && (
              <div className="rounded-xl border border-border bg-card p-5 space-y-5">
                {/* Verdict row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge
                    variant="outline"
                    className={cn("gap-1.5 px-2.5 py-1 text-xs font-semibold", FIT_BADGE_STYLES[result.fit])}
                  >
                    <FitIcon fit={result.fit} />
                    {t(`role_fit.verdict.${result.fit}`)}
                  </Badge>
                  <span className="text-xs font-mono text-muted-foreground">
                    {result.source === "ai" ? t("role_fit.source_ai") : t("role_fit.source_preset")}
                  </span>
                </div>

                {/* Headline & summary */}
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-foreground leading-snug">
                    {result.headline}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {result.summary}
                  </p>
                </div>

                {/* Strengths */}
                {result.strengths.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {t("role_fit.sections.strengths")}
                    </h4>
                    <ul className="space-y-2">
                      {result.strengths.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-foreground leading-relaxed">
                          <Check className="h-4 w-4 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Recommended cases */}
                {result.recommendedCases.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {t("role_fit.sections.cases")}
                    </h4>
                    <div className="grid gap-2.5">
                      {result.recommendedCases.map(({ slug, reason }) => {
                        const meta = CASE_META[slug]
                        if (!meta) return null
                        return (
                          <Link
                            key={slug}
                            to={meta.to}
                            onClick={() => setOpen(false)}
                            className="group flex items-start justify-between gap-3 rounded-lg border border-border bg-background p-3.5 transition-colors hover:border-primary"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge className={cn("text-white border-0 text-[11px] px-2 py-0", meta.badgeClass)}>
                                  {t(`home.projects.${meta.projectKey}.badge`)}
                                </Badge>
                                <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                                  {t(`home.projects.${meta.projectKey}.title`)}
                                </span>
                              </div>
                              <p className="text-xs text-muted-foreground leading-relaxed">
                                {reason}
                              </p>
                            </div>
                            <ArrowRight
                              className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all mt-1"
                              aria-hidden="true"
                            />
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Honest gaps */}
                {result.gaps.length > 0 && (
                  <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 space-y-2.5 dark:border-amber-800 dark:bg-amber-950">
                    <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {t("role_fit.sections.gaps")}
                    </h4>
                    <ul className="list-disc marker:text-amber-700 dark:marker:text-amber-400 pl-4 space-y-1.5 text-sm text-amber-950 dark:text-amber-100 leading-relaxed">
                      {result.gaps.map((gap) => (
                        <li key={gap}>{gap}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Result CTA footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("role_fit.cta_email")}
                    </a>
                    <a
                      href={LINKEDIN_URL}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5")}
                    >
                      LinkedIn
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      <span className="sr-only"> {t("a11y.new_tab")}</span>
                    </a>
                  </div>

                  <Button type="button" variant="ghost" size="sm" onClick={handleReset} className="gap-1.5 text-muted-foreground">
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("role_fit.reset")}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
