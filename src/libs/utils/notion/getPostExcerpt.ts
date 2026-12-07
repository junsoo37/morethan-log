import { ExtendedRecordMap } from "notion-types"
import { getTextContent } from "notion-utils"

const TEXT_BLOCK_TYPES = new Set([
  "text",
  "quote",
  "callout",
  "bulleted_list",
  "numbered_list",
])

const unwrap = (block: any) => block?.value?.value ?? block?.value

/**
 * Returns the opening text of a post, cut at a word boundary near `maxLength`.
 * Used as the meta description when the Notion `summary` is empty.
 */
export const getPostExcerpt = (
  recordMap: ExtendedRecordMap,
  pageId: string,
  maxLength = 160
) => {
  const page = unwrap(recordMap.block[pageId])
  const childIds: string[] = page?.content ?? []

  let excerpt = ""
  for (const id of childIds) {
    const block = unwrap(recordMap.block[id])
    if (!block || !TEXT_BLOCK_TYPES.has(block.type)) continue
    const text = getTextContent(block.properties?.title).trim()
    if (!text) continue
    excerpt = excerpt ? `${excerpt} ${text}` : text
    if (excerpt.length >= maxLength) break
  }

  excerpt = excerpt.replace(/\s+/g, " ")
  if (excerpt.length <= maxLength) return excerpt
  const cut = excerpt.slice(0, maxLength)
  const lastSpace = cut.lastIndexOf(" ")
  return `${cut.slice(0, lastSpace > maxLength * 0.6 ? lastSpace : maxLength)}…`
}
