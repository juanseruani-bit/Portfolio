export type FitLevel = "high" | "partial" | "low"

export type CaseSlug =
  | "discovery-hub"
  | "optimizador-rutas"
  | "ia-clinica"
  | "consumo-ia"
  | "design-system"

export type PresetId =
  | "product_designer"
  | "ux_engineer"
  | "design_systems"
  | "ai_product"

export type RoleFitResult = {
  fit: FitLevel
  headline: string
  summary: string
  strengths: string[]
  recommendedCases: {
    slug: CaseSlug
    reason: string
  }[]
  gaps: string[]
  source: "preset" | "ai"
}

export const CASE_META: Record<
  CaseSlug,
  { to: string; projectKey: "discovery_hub" | "ai_usage" | "routes" | "clinical_ai" | "design_system"; badgeClass: string }
> = {
  "discovery-hub": {
    to: "/proyectos/discovery-hub",
    projectKey: "discovery_hub",
    badgeClass: "bg-violet-700",
  },
  "optimizador-rutas": {
    to: "/proyectos/optimizador-rutas",
    projectKey: "routes",
    badgeClass: "bg-teal-700",
  },
  "ia-clinica": {
    to: "/proyectos/ia-clinica",
    projectKey: "clinical_ai",
    badgeClass: "bg-violet-600",
  },
  "consumo-ia": {
    to: "/proyectos/consumo-ia",
    projectKey: "ai_usage",
    badgeClass: "bg-indigo-600",
  },
  "design-system": {
    to: "/proyectos/design-system",
    projectKey: "design_system",
    badgeClass: "bg-fuchsia-700",
  },
}

export const PRESET_IDS: readonly PresetId[] = [
  "product_designer",
  "ux_engineer",
  "design_systems",
  "ai_product",
] as const

export const ROLE_FIT_PRESETS: Record<"es" | "en", Record<PresetId, RoleFitResult>> = {
  es: {
    product_designer: {
      fit: "high",
      headline: "Alta compatibilidad para Product Designer B2B / SaaS",
      summary:
        "Más de 5 años en productos complejos B2B y HealthTech (HMM, Avature, DinoCloud), combinando discovery de punta a punta con criterio de negocio.",
      strengths: [
        "Discovery completo junto a negocio e ingeniería, con impacto medido en producción (+32% visitas médicas y 4–5 h/día ahorradas en planificación).",
        "Experiencia adaptando flujos y reglas para 10+ clientes enterprise en SaaS de RR.HH. (Avature) y productos operativos en logística y automotriz.",
        "Formación en Administración de Empresas para reencuadrar pedidos comerciales según restricciones reales de contratos y operación.",
      ],
      recommendedCases: [
        {
          slug: "optimizador-rutas",
          reason: "Muestra descubrimiento operativo, diseño con humano en control y resultados medidos en producción.",
        },
        {
          slug: "consumo-ia",
          reason: "Muestra criterio de producto al transformar un pedido de monetización en un sistema de control de gasto.",
        },
      ],
      gaps: [
        "5+ años de experiencia: si buscan un perfil Staff/Principal (7–10+ años) o gestión de equipos grandes, sería un rol stretch.",
        "Sin experiencia en fintech/cripto ni en diseño de marca, ilustración o motion.",
      ],
      source: "preset",
    },
    ux_engineer: {
      fit: "high",
      headline: "Compatibilidad directa para UX Engineer / Design Engineer",
      summary:
        "Trabajo diario en React, TypeScript y React Native para prototipar en código, mantener componentes compartidos y acercar diseño a ingeniería.",
      strengths: [
        "Creación de un hub de prototipado en código (1 app web + 3 apps React Native) basado en código de producción, reemplazando mockups estáticos.",
        "Mantenimiento de dos bibliotecas de diseño en código (MUI 7 y React Native) con tokens semánticos, PRs, ADRs y releases versionados.",
        "Automatización de handoff a desarrollo con requisitos con ID, casos de prueba y testIDs para QA integrados con Jira.",
      ],
      recommendedCases: [
        {
          slug: "discovery-hub",
          reason: "Detalla el monorepo de prototipado en código, las 4 skills de Claude Code y el harness de verificación que conectan discovery con QA.",
        },
        {
          slug: "design-system",
          reason: "Muestra gobernanza de componentes en código, tokens, catálogo público en vivo y migración MUI 4 → 7 en ~3–4 semanas.",
        },
      ],
      gaps: [
        "Foco en UI, prototipado, tokens y librerías de componentes: no es un perfil de ingeniería backend, infraestructura ni arquitectura full-stack.",
        "Inglés nivel B2 (funcional para trabajo diario, no nativo).",
      ],
      source: "preset",
    },
    design_systems: {
      fit: "high",
      headline: "Alta compatibilidad para Design Systems orientados a código",
      summary:
        "Experiencia escalando sistemas con Atomic Design en SaaS enterprise y gobernando bibliotecas multiplataforma directamente en código.",
      strengths: [
        "Dos bibliotecas en uso en 8 frontends: web (React + MUI 7) y mobile (3 bibliotecas React Native unificadas en 1).",
        "Migración de MUI 4 a 7 en ~3–4 semanas apoyada en agentes de IA para mapear impacto y revisar diferencias visuales pantalla por pantalla.",
        "Tokens semánticos compartidos (con soporte para dark mode), PRs, ADRs, skill de release en GitHub e implementación pública de referencia con catálogo en vivo.",
      ],
      recommendedCases: [
        {
          slug: "design-system",
          reason: "Recorre arquitectura de librerías web/mobile, tokens, gobernanza en código y la migración a MUI 7.",
        },
        {
          slug: "discovery-hub",
          reason: "Muestra cómo los prototipos consumen los mismos componentes y tokens del sistema.",
        },
      ],
      gaps: [
        "En el rol actual Figma quedó deprecado a favor de código; si el equipo busca gestión exclusiva de bibliotecas en Figma, conviene alinearlo.",
        "Sin foco en sistemas de marca, editorial o motion design.",
      ],
      source: "preset",
    },
    ai_product: {
      fit: "partial",
      headline: "Buena alineación en workflows con IA; alcance acotado en chat conversacional",
      summary:
        "Experiencia concreta diseñando productos alrededor de agentes de IA y automatizando el propio flujo de diseño con skills de Claude Code.",
      strengths: [
        "Diseño en producción del control de gasto y cortes por organización para agentes de IA (notas clínicas, análisis de imágenes y soporte).",
        "Construcción de 4 skills de agentes (discovery-start, discovery-phase, synth-run y handoff) con harness determinista de verificación y 12 personas YAML.",
        "Prototipado de patrones UX de output de IA (ambient scribe y revisión campo por campo con nivel de confianza y cita de origen).",
      ],
      recommendedCases: [
        {
          slug: "ia-clinica",
          reason: "Muestra diseño mobile de output de IA: escriba ambiental, confianza binaria con cita de origen y manejo de fallas.",
        },
        {
          slug: "discovery-hub",
          reason: "Muestra uso práctico y estructurado de agentes de IA en discovery, testing sintético y handoff.",
        },
      ],
      gaps: [
        "Sin interfaces conversacionales / de chat para usuarios finales lanzadas a producción.",
        "Perfil de producto y UX Engineering, no de ingeniería ML ni evaluación estadística de modelos.",
      ],
      source: "preset",
    },
  },
  en: {
    product_designer: {
      fit: "high",
      headline: "Strong fit for B2B / SaaS Product Designer roles",
      summary:
        "5+ years designing complex B2B and HealthTech products (HMM, Avature, DinoCloud), combining end-to-end discovery with business judgment.",
      strengths: [
        "End-to-end discovery with business and engineering, with measured production results (+32% medical visits and 4–5 h/day saved in scheduling).",
        "Customized HR SaaS workflows and rules for 10+ enterprise clients at Avature, plus logistics and automotive products at DinoCloud.",
        "Business Administration degree that helps reframe commercial requests around real contract and operational limits.",
      ],
      recommendedCases: [
        {
          slug: "optimizador-rutas",
          reason: "Shows operational discovery, human-in-the-loop automation, and measured results after launch.",
        },
        {
          slug: "consumo-ia",
          reason: "Shows product thinking when turning a monetization request into a spend-control system.",
        },
      ],
      gaps: [
        "5+ years of experience: Staff/Principal roles (7–10+ years) or large team management would be a stretch.",
        "No fintech/crypto background, and not focused on brand identity, illustration, or motion design.",
      ],
      source: "preset",
    },
    ux_engineer: {
      fit: "high",
      headline: "Direct fit for UX Engineer / Design Engineer roles",
      summary:
        "Hands-on work in React, TypeScript, and React Native to prototype in code, maintain shared UI libraries, and bridge design with engineering.",
      strengths: [
        "Built a code-based prototyping hub (1 web app + 3 React Native apps) grounded in production code, replacing static Figma mockups.",
        "Maintains two shared code libraries (MUI 7 and React Native) with semantic tokens, PRs, ADRs, and versioned releases.",
        "Automated developer handoff with requirement IDs, test cases, and QA testIDs integrated with Jira.",
      ],
      recommendedCases: [
        {
          slug: "discovery-hub",
          reason: "Walks through the code prototyping monorepo, the 4 Claude Code skills, and the verification harness linking discovery to QA.",
        },
        {
          slug: "design-system",
          reason: "Shows code-first component governance, tokens, live public catalog, and a 3–4 week MUI 4 to 7 migration.",
        },
      ],
      gaps: [
        "Focused on UI, code prototyping, tokens, and component libraries — not backend, infrastructure, or full-stack engineering.",
        "English level is B2 (comfortable working in English, not native).",
      ],
      source: "preset",
    },
    design_systems: {
      fit: "high",
      headline: "Strong fit for code-first Design Systems roles",
      summary:
        "Experience scaling Atomic Design across enterprise SaaS clients and maintaining multi-platform libraries directly in code.",
      strengths: [
        "Two shared libraries used across 8 frontends: web (React + MUI 7) and mobile (3 React Native libraries merged into 1).",
        "Executed an MUI 4 to 7 migration in ~3–4 weeks using AI agents for impact mapping and screen-by-screen visual checks.",
        "Shared semantic tokens (supporting dark mode), governance via PRs and ADRs, a GitHub release skill, and a public reference repo with a live catalog.",
      ],
      recommendedCases: [
        {
          slug: "design-system",
          reason: "Covers web and mobile library architecture, semantic tokens, code governance, and the MUI 7 migration.",
        },
        {
          slug: "discovery-hub",
          reason: "Shows how prototypes use the exact same components and tokens as production.",
        },
      ],
      gaps: [
        "Figma was deprecated in favor of code in the current role; worth aligning if the team needs Figma-only library management.",
        "Not focused on brand guidelines, editorial systems, or motion design.",
      ],
      source: "preset",
    },
    ai_product: {
      fit: "partial",
      headline: "Strong fit for AI workflows; gap in shipped chat UIs",
      summary:
        "Hands-on experience designing products around AI agents and building agent workflows to improve product discovery and handoff.",
      strengths: [
        "Shipped spend control and per-organization cutoffs for production AI agents (clinical notes, image analysis, and support).",
        "Built 4 Claude Code skills (discovery-start, discovery-phase, synth-run, handoff) with a deterministic verification harness and 12 YAML personas.",
        "Prototyped AI output UX patterns (ambient clinical scribe and field-by-field review with confidence badges and source quotes).",
      ],
      recommendedCases: [
        {
          slug: "ia-clinica",
          reason: "Shows mobile AI output UX: ambient scribe, binary confidence with source quotes, and offline/partial failure states.",
        },
        {
          slug: "discovery-hub",
          reason: "Shows practical, structured use of AI agents across discovery, synthetic testing, and handoff.",
        },
      ],
      gaps: [
        "No conversational or end-user chat UIs shipped to production.",
        "Product design and UX Engineering focus — not ML engineering or model evaluation.",
      ],
      source: "preset",
    },
  },
}
