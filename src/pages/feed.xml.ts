import { GetServerSideProps } from "next"
import { CONFIG } from "site.config"
import { idToUuid } from "notion-utils"
import { getPosts, getRecordMap } from "src/apis"
import { getPostParagraphs } from "src/libs/utils/notion/getPostExcerpt"
import { filterPosts } from "src/libs/utils/notion"
import { postUrl } from "src/libs/utils/seo"
import { escapeXml } from "src/libs/utils/xml"

// The feed lists the latest posts only; the sitemap lists every post.
const FEED_SIZE = 20

// RSS 2.0 feed per language: /feed.xml lists Korean posts, /en/feed.xml
// English ones. Built per request and cached at the edge, like the sitemap.
// Items carry the full post text, which Naver asks of feeds it indexes.
export const getServerSideProps: GetServerSideProps = async ({
  res,
  locale,
}) => {
  const lang = locale === "en" ? "en" : "ko"
  const posts = filterPosts(await getPosts())
    .filter((post) => (post.language ?? "ko") === lang)
    .slice(0, FEED_SIZE)
  const bodies = await Promise.all(
    posts.map(async (post) => {
      const recordMap = await getRecordMap(post.id)
      return getPostParagraphs(
        recordMap,
        idToUuid(post.id.replace(/-/g, ""))
      )
        .map((paragraph) => `<p>${escapeXml(paragraph)}</p>`)
        .join("")
    })
  )
  const siteUrl = lang === "en" ? `${CONFIG.link}/en` : CONFIG.link
  const feedUrl = `${siteUrl}/feed.xml`

  const items = posts
    .map((post, index) => {
      const url = postUrl(post.slug)
      const published = new Date(
        post.date?.start_date || post.createdTime
      ).toUTCString()
      return `<item>
<title>${escapeXml(post.title)}</title>
<link>${escapeXml(url)}</link>
<guid isPermaLink="true">${escapeXml(url)}</guid>
<pubDate>${published}</pubDate>${
        bodies[index]
          ? `\n<description>${escapeXml(bodies[index])}</description>`
          : ""
      }${(post.tags ?? [])
        .map((tag) => `\n<category>${escapeXml(tag)}</category>`)
        .join("")}
</item>`
    })
    .join("\n")

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escapeXml(CONFIG.blog.title)}</title>
<link>${escapeXml(siteUrl)}</link>
<description>${escapeXml(CONFIG.blog.description)}</description>
<language>${lang}</language>
<atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml"/>
${items}
</channel>
</rss>`

  res.setHeader("Content-Type", "application/rss+xml; charset=utf-8")
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=3600, stale-while-revalidate=86400"
  )
  res.end(body)
  return { props: {} }
}

const Feed = () => null
export default Feed
