import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ArrowDown, ArrowRight, ExternalLink, GitBranch, Layers, Monitor, Moon, Smartphone, Sun } from "lucide-react"
import { useTranslation } from "react-i18next"

type BrandKey = "indigo" | "emerald" | "amber"
type SandboxMode = "light" | "dark"

interface SandboxPalette {
  bgCanvas: string
  bgSurface: string
  border: string
  borderFocus: string
  textPrimary: string
  textSecondary: string
  actionPrimary: string
  actionPrimaryHover: string
  actionPrimaryText: string
  secondaryBg: string
  secondaryText: string
  successSurface: string
  successBorder: string
  successText: string
  successSolid: string
  warningSurface: string
  warningText: string
  brandHexLabel: string
}

const BRAND_META: { id: BrandKey; label: string; dot: string }[] = [
  { id: "indigo", label: "Indigo", dot: "#4F46E5" },
  { id: "emerald", label: "Emerald", dot: "#047857" },
  { id: "amber", label: "Amber", dot: "#B45309" },
]

function getSandboxPalette(mode: SandboxMode, brand: BrandKey): SandboxPalette {
  const brandLight: Record<BrandKey, { main: string; hover: string; soft: string; step: string }> = {
    indigo: { main: "#4F46E5", hover: "#4338CA", soft: "#EEF2FF", step: "indigo.600" },
    emerald: { main: "#047857", hover: "#065F46", soft: "#ECFDF5", step: "emerald.700" },
    amber: { main: "#B45309", hover: "#92400E", soft: "#FFFBEB", step: "amber.700" },
  }
  const brandDark: Record<BrandKey, { main: string; hover: string; soft: string; text: string; step: string }> = {
    indigo: { main: "#818CF8", hover: "#A5B4FC", soft: "#1F2438", text: "#A5B4FC", step: "indigo.400" },
    emerald: { main: "#34D399", hover: "#6EE7B7", soft: "#112922", text: "#6EE7B7", step: "emerald.400" },
    amber: { main: "#FBBF24", hover: "#FCD34D", soft: "#2B2110", text: "#FCD34D", step: "amber.400" },
  }

  if (mode === "light") {
    const b = brandLight[brand]
    return {
      bgCanvas: "#FFFFFF",
      bgSurface: "#F8F9FB",
      border: "#E4E7EC",
      borderFocus: b.main,
      textPrimary: "#131620",
      textSecondary: "#475467",
      actionPrimary: b.main,
      actionPrimaryHover: b.hover,
      actionPrimaryText: "#FFFFFF",
      secondaryBg: b.soft,
      secondaryText: b.main,
      successSurface: "#ECFDF3",
      successBorder: "#ABEFC6",
      successText: "#067647",
      successSolid: "#079455",
      warningSurface: "#FFFAEB",
      warningText: "#B54708",
      brandHexLabel: b.step,
    }
  }

  const b = brandDark[brand]
  return {
    bgCanvas: "#0B0D12",
    bgSurface: "#131620",
    border: "#272D3D",
    borderFocus: b.main,
    textPrimary: "#F8FAFC",
    textSecondary: "#CBD5E1",
    actionPrimary: b.main,
    actionPrimaryHover: b.hover,
    actionPrimaryText: "#0B0D12",
    secondaryBg: b.soft,
    secondaryText: b.text,
    successSurface: "#052E1E",
    successBorder: "#074D31",
    successText: "#47CD89",
    successSolid: "#47CD89",
    warningSurface: "#2E1605",
    warningText: "#FDB022",
    brandHexLabel: b.step,
  }
}

export const REFERENCE_REPO_URL = "https://github.com/juanseruani-bit/multiplatform-design-system"
export const LIVE_CATALOG_URL = "https://multiplatform-design-system.vercel.app"

/* ─── 1. Architecture Diagram (Before vs After) ─── */
export function DesignSystemArchitectureDiagram() {
  const { i18n } = useTranslation()
  const isEs = i18n.language.startsWith("es")

  return (
    <div className="mt-10 max-w-[1000px] grid grid-cols-1 lg:grid-cols-[1fr_auto_1.25fr] gap-4 items-stretch">
      {/* Before */}
      <Card className="border-border bg-muted">
        <CardContent className="p-5 flex flex-col gap-3 h-full">
          <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
            {isEs ? "Antes · Bibliotecas aisladas" : "Before · Isolated libraries"}
          </p>
          <div className="space-y-2 text-xs">
            <div className="rounded-md border border-dashed border-border bg-background p-3">
              <p className="font-semibold text-foreground mb-1">
                {isEs ? "Web backoffice (~5 MFE)" : "Web backoffice (~5 MFEs)"}
              </p>
              <p className="text-muted-foreground">
                {isEs ? "MUI 4 + estilos y colores hex duplicados por pantalla" : "MUI 4 + hardcoded hex colors repeated per screen"}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(isEs ? ["App 1 (lib A)", "App 2 (lib B)", "App 3 (lib C)"] : ["App 1 (lib A)", "App 2 (lib B)", "App 3 (lib C)"]).map((app) => (
                <div key={app} className="rounded-md border border-dashed border-border bg-background p-2 text-center text-muted-foreground">
                  {app}
                </div>
              ))}
            </div>
            <p className="text-muted-foreground pt-1">
              {isEs ? "Figma separado de producción · sin fuente única" : "Figma drifting from production · no single source"}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-center text-muted-foreground">
        <ArrowRight className="h-5 w-5 hidden lg:block" aria-hidden="true" />
        <ArrowDown className="h-5 w-5 lg:hidden" aria-hidden="true" />
      </div>

      {/* After */}
      <Card className="border-primary bg-card">
        <CardContent className="p-5 flex flex-col gap-3 h-full">
          <p className="text-xs font-mono uppercase tracking-wider text-primary">
            {isEs ? "Después · 1 contrato de tokens, 2 bibliotecas" : "After · 1 token contract, 2 libraries"}
          </p>

          <div className="rounded-md border border-primary bg-muted p-3 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 text-xs">
              <Layers className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              <span className="font-semibold text-foreground">@ds/tokens</span>
              <span className="text-muted-foreground">
                {isEs ? "Primitivos → Semánticos → Componentes" : "Primitives → Semantics → Components"}
              </span>
            </div>
            <Badge variant="default" className="text-[10px]">
              {isEs ? "Fuente única" : "Single source"}
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-md border border-border bg-background p-3">
              <p className="font-semibold text-foreground flex items-center gap-1.5 mb-1">
                <Monitor className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {isEs ? "Biblioteca Web (MUI 7)" : "Web Library (MUI 7)"}
              </p>
              <p className="text-muted-foreground">
                {isEs ? "5 micro-frontends de backoffice · tablas, filtros y teclado" : "5 backoffice MFEs · tables, filters & keyboard"}
              </p>
            </div>
            <div className="rounded-md border border-border bg-background p-3">
              <p className="font-semibold text-foreground flex items-center gap-1.5 mb-1">
                <Smartphone className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {isEs ? "Biblioteca Mobile (RN)" : "Mobile Library (RN)"}
              </p>
              <p className="text-muted-foreground">
                {isEs ? "3 apps unificadas (3 → 1) · targets táctiles ≥ 44px" : "3 apps merged (3 → 1) · ≥ 44px touch targets"}
              </p>
            </div>
          </div>

          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <GitBranch className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
            {isEs
              ? "Gobernanza: PR revisado → ADR → tag de Git (vX.Y.Z) → cada frontend adopta en su PR"
              : "Governance: reviewed PR → ADR → Git tag (vX.Y.Z) → each frontend opts in via PR"}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

/* ─── 2. Interactive Live Token Sandbox (Light/Dark + Multi-brand) ─── */
export function DesignSystemTokenSandbox() {
  const { i18n } = useTranslation()
  const isEs = i18n.language.startsWith("es")
  const [mode, setMode] = useState<SandboxMode>("light")
  const [brand, setBrand] = useState<BrandKey>("indigo")
  const [inputValue, setInputValue] = useState("release-v1.1.0")

  const p = getSandboxPalette(mode, brand)

  const tokenRows = [
    { name: "tokens.bg.canvas", value: p.bgCanvas },
    { name: "tokens.bg.surface", value: p.bgSurface },
    { name: "tokens.text.primary", value: p.textPrimary },
    { name: "tokens.action.primary", value: p.actionPrimary },
    { name: "tokens.action.primaryHover", value: p.actionPrimaryHover },
    { name: "tokens.border.focus", value: p.borderFocus },
    { name: "tokens.feedback.success.solid", value: p.successSolid },
  ]

  return (
    <div className="mt-10 max-w-[1000px]">
      <Card className="border-border bg-card overflow-hidden">
        {/* Sandbox toolbar */}
        <div className="px-5 py-4 border-b border-border bg-muted flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-foreground">
              {isEs ? "Probar el modelo de tokens en vivo" : "Try the token model live"}
            </p>
            <p className="text-xs text-muted-foreground">
              {isEs
                ? "Al cambiar el modo o la marca (Tier 1), los componentes se actualizan sin tocar su código."
                : "Switch mode or brand (Tier 1): components update with zero code changes."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Brand selector */}
            <div
              role="group"
              aria-label={isEs ? "Selector de marca" : "Brand selector"}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-background p-1"
            >
              {BRAND_META.map((b) => {
                const active = brand === b.id
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBrand(b.id)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors",
                      active ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: b.dot }} aria-hidden="true" />
                    {b.label}
                  </button>
                )
              })}
            </div>

            {/* Light / Dark toggle */}
            <button
              type="button"
              onClick={() => setMode(mode === "light" ? "dark" : "light")}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
            >
              {mode === "light" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
              {mode === "light" ? (isEs ? "Ver oscuro" : "Switch dark") : isEs ? "Ver claro" : "Switch light"}
            </button>
          </div>
        </div>

        {/* Sandbox body */}
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: resolved semantic tokens */}
          <div className="p-5 border-b md:border-b-0 md:border-r border-border bg-background">
            <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-3">
              Tier 2 · {brand} ({p.brandHexLabel}) · {mode}
            </p>
            <ul className="space-y-2">
              {tokenRows.map((row) => (
                <li
                  key={row.name}
                  className="flex items-center justify-between gap-2 rounded border border-border px-2.5 py-1.5 text-xs"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-4 w-4 rounded border border-border shrink-0"
                      style={{ backgroundColor: row.value }}
                      aria-hidden="true"
                    />
                    <code className="truncate text-foreground">{row.name}</code>
                  </span>
                  <code className="text-muted-foreground shrink-0">{row.value}</code>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: live preview styled strictly with resolved tokens */}
          <div
            className="p-5 transition-colors duration-200 flex flex-col justify-between gap-4"
            style={{ backgroundColor: p.bgCanvas, color: p.textPrimary }}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono uppercase tracking-wider" style={{ color: p.textSecondary }}>
                  {isEs ? "Vista en vivo (Web + Mobile)" : "Live preview (Web + Mobile)"}
                </span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{ backgroundColor: p.secondaryBg, color: p.secondaryText }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: p.actionPrimary }} />
                  {brand} · {mode}
                </span>
              </div>

              {/* Card inside sandbox */}
              <div
                className="rounded-lg p-4 space-y-3"
                style={{ backgroundColor: p.bgSurface, border: `1px solid ${p.border}` }}
              >
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="rounded-md px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
                    style={{ backgroundColor: p.actionPrimary, color: p.actionPrimaryText }}
                  >
                    {isEs ? "Guardar cambios" : "Save changes"}
                  </button>
                  <button
                    type="button"
                    className="rounded-md px-3.5 py-2 text-xs font-semibold"
                    style={{
                      backgroundColor: "transparent",
                      color: p.textPrimary,
                      border: `1px solid ${p.border}`,
                    }}
                  >
                    {isEs ? "Cancelar" : "Cancel"}
                  </button>
                </div>

                <div className="space-y-1">
                  <label htmlFor="ds-sandbox-input" className="block text-xs font-medium" style={{ color: p.textPrimary }}>
                    {isEs ? "Tag de release" : "Release tag"}
                  </label>
                  <input
                    id="ds-sandbox-input"
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="w-full rounded-md px-3 py-1.5 text-xs outline-none"
                    style={{
                      backgroundColor: p.bgCanvas,
                      color: p.textPrimary,
                      border: `2px solid ${p.borderFocus}`,
                    }}
                  />
                </div>

                <div
                  className="rounded-md px-3 py-2 text-xs flex items-center gap-2"
                  style={{
                    backgroundColor: p.successSurface,
                    border: `1px solid ${p.successBorder}`,
                    color: p.successText,
                  }}
                >
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: p.successSolid }} />
                  {isEs ? "Validado en modo claro y oscuro sin tocar el componente." : "Validated in light and dark mode without editing component code."}
                </div>
              </div>
            </div>

            {/* Mobile touch spec pill */}
            <div
              className="rounded-md px-3 py-2 text-[11px] flex items-center justify-between gap-2"
              style={{ backgroundColor: p.bgSurface, border: `1px solid ${p.border}`, color: p.textSecondary }}
            >
              <span className="flex items-center gap-1.5">
                <Smartphone className="h-3.5 w-3.5" style={{ color: p.actionPrimary }} />
                {isEs ? "@ds/mobile consume el mismo contrato (altura táctil ≥ 44px)" : "@ds/mobile consumes the same contract (≥ 44px touch height)"}
              </span>
            </div>
          </div>
        </div>

        {/* Footer links to live catalog & public reference repo */}
        <div className="px-5 py-3.5 border-t border-border bg-muted flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {isEs
              ? "Implementación pública de referencia (libre de NDA): monorepo con @ds/tokens, @ds/web (MUI 7), @ds/mobile (React Native), catálogo vivo y ADRs."
              : "Public reference implementation (NDA-free): monorepo with @ds/tokens, @ds/web (MUI 7), @ds/mobile (React Native), live catalog and ADRs."}
          </p>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={LIVE_CATALOG_URL}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ size: "sm", variant: "default" }), "shrink-0")}
            >
              {isEs ? "Explorar catálogo en vivo" : "Open live catalog"}
              <ExternalLink className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={REFERENCE_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ size: "sm", variant: "outline" }), "shrink-0")}
            >
              {isEs ? "Ver repositorio en GitHub" : "View repo on GitHub"}
              <ExternalLink className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </Card>
    </div>
  )
}

/* ─── 3. Governance Artifacts (Sample ADR + Release Note) ─── */
export function DesignSystemGovernanceArtifacts() {
  const { i18n } = useTranslation()
  const isEs = i18n.language.startsWith("es")

  return (
    <div className="mt-8 space-y-3 max-w-[1000px]">
      <details className="rounded-lg border border-border bg-card">
        <summary className="cursor-pointer px-5 py-3.5 text-sm font-semibold text-foreground select-none">
          {isEs
            ? "Ver ejemplo de ADR · ADR-002: Dos bibliotecas separadas con tokens compartidos"
            : "View sample ADR · ADR-002: Separate web and mobile libraries sharing one token contract"}
        </summary>
        <div className="px-5 pb-5 pt-2 border-t border-border text-sm text-muted-foreground space-y-2.5 leading-relaxed">
          <p>
            <strong className="text-foreground">{isEs ? "Contexto: " : "Context: "}</strong>
            {isEs
              ? "5 micro-frontends web densos en datos y 3 apps mobile con bibliotecas separadas que duplicaban botones, inputs y estados."
              : "5 data-dense web micro-frontends and 3 mobile apps with separate libraries duplicating buttons, inputs and states."}
          </p>
          <p>
            <strong className="text-foreground">{isEs ? "Decisión: " : "Decision: "}</strong>
            {isEs
              ? "Consolidar mobile en una biblioteca propia de React Native y mantener web sobre MUI 7. Compartir @ds/tokens y criterios en vez de forzar un solo runtime."
              : "Merge mobile into one custom React Native library and keep web on MUI 7. Share @ds/tokens and rules instead of forcing one runtime."}
          </p>
          <p>
            <strong className="text-foreground">{isEs ? "Alternativa descartada: " : "Rejected alternative: "}</strong>
            {isEs
              ? "Una biblioteca universal con react-native-web (penalizaba tablas complejas, teclado y accesibilidad de backoffice)."
              : "One universal library via react-native-web (hurt complex tables, keyboard navigation and backoffice accessibility)."}
          </p>
        </div>
      </details>

      <details className="rounded-lg border border-border bg-card">
        <summary className="cursor-pointer px-5 py-3.5 text-sm font-semibold text-foreground select-none">
          {isEs
            ? "Ver ejemplo de release note (Added / Changed / Fixed) y adopción por tag"
            : "View sample release note (Added / Changed / Fixed) and tag pinning"}
        </summary>
        <div className="px-5 pb-5 pt-3 border-t border-border grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-2 text-muted-foreground leading-relaxed">
            <p className="font-mono font-semibold text-foreground">v1.1.0</p>
            <p>
              <strong className="text-foreground">Added: </strong>
              {isEs
                ? "Soporte multi-brand en Tier 1 y DsTable / DsListItem."
                : "Multi-brand support in Tier 1 and DsTable / DsListItem."}
            </p>
            <p>
              <strong className="text-foreground">Changed: </strong>
              {isEs
                ? "Contraste en modo oscuro ajustado a WCAG 2.2 AA."
                : "Dark mode contrast tuned to WCAG 2.2 AA."}
            </p>
            <p>
              <strong className="text-foreground">Fixed: </strong>
              {isEs
                ? "Anillo :focus-visible en botones ghost y cierre de alertas."
                : "Visible focus ring on ghost buttons and alert dismiss actions."}
            </p>
          </div>
          <pre className="rounded-md border border-border bg-muted p-3 font-mono text-[11px] leading-relaxed overflow-x-auto text-foreground">
            <code>{`// package.json (consumer MFE)
"dependencies": {
  "@ds/tokens": "git+...#v1.1.0",
  "@ds/web":    "git+...#v1.1.0"
}`}</code>
          </pre>
        </div>
      </details>
    </div>
  )
}
