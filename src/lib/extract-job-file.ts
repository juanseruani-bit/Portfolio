export const MIN_JOB_CHARS = 20
export const MAX_JOB_CHARS = 7000
export const MAX_PDF_BYTES = 2 * 1024 * 1024 // 2 MB
export const MAX_TEXT_BYTES = 100 * 1024 // 100 KB
export const MAX_PDF_PAGES = 4

export type FileExtractErrorCode =
  | "file_type"
  | "file_too_large_pdf"
  | "file_too_large_text"
  | "file_invalid_pdf"
  | "file_empty_pdf"
  | "file_empty"
  | "file_read_error"

export class FileExtractError extends Error {
  code: FileExtractErrorCode
  constructor(code: FileExtractErrorCode) {
    super(code)
    this.code = code
  }
}

export type ExtractedJobFile = {
  text: string
  fileName: string
  truncated: boolean
  truncatedByPages: boolean
  pagesRead: number
}

function getExtension(name: string): string {
  const idx = name.lastIndexOf(".")
  return idx >= 0 ? name.slice(idx).toLowerCase() : ""
}

function normalizeText(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function hasPdfHeader(bytes: Uint8Array): boolean {
  const limit = Math.min(bytes.length, 1024)
  const header = new TextDecoder("ascii").decode(bytes.subarray(0, limit))
  return header.includes("%PDF-")
}

export async function extractTextFromJobFile(file: File): Promise<ExtractedJobFile> {
  const ext = getExtension(file.name)
  const isPdf = ext === ".pdf" || file.type === "application/pdf"
  const isText = ext === ".txt" || ext === ".md" || file.type === "text/plain" || file.type === "text/markdown"

  if (!isPdf && !isText) {
    throw new FileExtractError("file_type")
  }

  if (isPdf) {
    if (file.size > MAX_PDF_BYTES) {
      throw new FileExtractError("file_too_large_pdf")
    }

    let bytes: Uint8Array
    try {
      bytes = new Uint8Array(await file.arrayBuffer())
    } catch {
      throw new FileExtractError("file_read_error")
    }

    if (!hasPdfHeader(bytes)) {
      throw new FileExtractError("file_invalid_pdf")
    }

    try {
      // Loaded lazily only when a visitor uploads a PDF (0 KB on initial page load)
      const [pdfjs, workerModule] = await Promise.all([
        import("pdfjs-dist"),
        import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
      ])
      pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default

      const loadingTask = pdfjs.getDocument({ data: bytes, useSystemFonts: true })
      const pdf = await loadingTask.promise

      try {
        const totalPages = pdf.numPages
        const pagesToRead = Math.min(totalPages, MAX_PDF_PAGES)
        const parts: string[] = []
        let collectedLen = 0

        for (let pageNum = 1; pageNum <= pagesToRead; pageNum++) {
          const page = await pdf.getPage(pageNum)
          const content = await page.getTextContent()
          const lineChunks: string[] = []

          for (const item of content.items) {
            if ("str" in item) {
              lineChunks.push(item.str)
              if (item.hasEOL) lineChunks.push("\n")
              else lineChunks.push(" ")
            }
          }

          const pageText = lineChunks.join("").replace(/[ ]{2,}/g, " ").trim()
          if (pageText) {
            parts.push(pageText)
            collectedLen += pageText.length
          }
          if (collectedLen > MAX_JOB_CHARS + 500) break
        }

        const normalized = normalizeText(parts.join("\n\n"))
        if (normalized.length < MIN_JOB_CHARS) {
          throw new FileExtractError("file_empty_pdf")
        }

        const truncated = normalized.length > MAX_JOB_CHARS
        const truncatedByPages = totalPages > MAX_PDF_PAGES

        return {
          text: truncated ? normalized.slice(0, MAX_JOB_CHARS).trimEnd() : normalized,
          fileName: file.name,
          truncated,
          truncatedByPages,
          pagesRead: pagesToRead,
        }
      } finally {
        await loadingTask.destroy()
      }
    } catch (err) {
      if (err instanceof FileExtractError) throw err
      throw new FileExtractError("file_read_error")
    }
  }

  // .txt or .md
  if (file.size > MAX_TEXT_BYTES) {
    throw new FileExtractError("file_too_large_text")
  }

  let rawText: string
  try {
    rawText = await file.text()
  } catch {
    throw new FileExtractError("file_read_error")
  }

  if (rawText.includes("\0")) {
    throw new FileExtractError("file_type")
  }

  const normalized = normalizeText(rawText)
  if (normalized.length < MIN_JOB_CHARS) {
    throw new FileExtractError("file_empty")
  }

  const truncated = normalized.length > MAX_JOB_CHARS
  return {
    text: truncated ? normalized.slice(0, MAX_JOB_CHARS).trimEnd() : normalized,
    fileName: file.name,
    truncated,
    truncatedByPages: false,
    pagesRead: 1,
  }
}
