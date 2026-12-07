import { GetServerSideProps } from "next"
import { CONFIG } from "site.config"
import { getPosts } from "src/apis"
import { filterPosts } from "src/libs/utils/notion"
import { postUrl } from "src/libs/utils/seo"
import { escapeXml } from "src/libs/utils/xml"

// RSS 2.0 feed per language: /feed.xml lists Korean posts, /en/feed.xml
// English ones. Built per request and cached at the edge, like the sitemap.
export const getServerSideProps: GetServerSideProps = async ({
  res,
  locale,
}) => {
  const lang = locale === "en" ? "en" : "ko"
  const posts = filterPosts(await getPosts()).filter(
    (post) => (post.language ?? "ko") === lang
  )
  const siteUrl = lang === "en" ? `${CONFIG.link}/en` : CONFIG.link
  const feedUrl = `${siteUrl}/feed.xml`

  const items = posts
    .map((post) => {
      const url = postUrl(post.slug)
      const published = new Date(
        post.date?.start_date || post.createdTime
      ).toUTCString()
      return `<item>
<title>${escapeXml(post.title)}</title>
<link>${escapeXml(url)}</link>
<guid isPermaLink="true">${escapeXml(url)}</guid>
<pubDate>${published}</pubDate>${
        post.summary
          ? `\n<description>${escapeXml(post.summary)}</description>`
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
