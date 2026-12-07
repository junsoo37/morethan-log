import { GetServerSideProps } from "next"
import { CONFIG } from "site.config"
import { getPosts } from "src/apis"
import { filterPosts } from "src/libs/utils/notion"
import { findTwinSlug, postUrl } from "src/libs/utils/seo"
import { escapeXml } from "src/libs/utils/xml"

// Built per request (and cached at the edge) so a post published in Notion
// appears without a redeploy, with its real last-edited date.
export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const posts = filterPosts(await getPosts(), {
    acceptStatus: ["Public", "PublicOnDetail"],
    acceptType: ["Paper", "Post", "Page"],
  })

  const homeAlternates = [
    { hrefLang: "ko", href: CONFIG.link },
    { hrefLang: "en", href: `${CONFIG.link}/en` },
    { hrefLang: "x-default", href: CONFIG.link },
  ]

  const urls = [
    { loc: CONFIG.link, alternates: homeAlternates },
    { loc: `${CONFIG.link}/en`, alternates: homeAlternates },
    ...posts.map((post) => {
      const loc = postUrl(post.slug)
      const twinSlug = findTwinSlug(post, posts)
      const lang = post.language ?? "ko"
      const alternates = twinSlug
        ? [
            { hrefLang: lang, href: loc },
            { hrefLang: lang === "ko" ? "en" : "ko", href: postUrl(twinSlug) },
            {
              hrefLang: "x-default",
              href: lang === "ko" ? loc : postUrl(twinSlug),
            },
          ]
        : []
      return { loc, lastmod: post.lastEditedTime, alternates }
    }),
  ]

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls
  .map(
    (url) => `<url><loc>${escapeXml(url.loc)}</loc>${
      "lastmod" in url && url.lastmod ? `<lastmod>${url.lastmod}</lastmod>` : ""
    }${url.alternates
      .map(
        (a) =>
          `<xhtml:link rel="alternate" hreflang="${a.hrefLang}" href="${escapeXml(
            a.href
          )}"/>`
      )
      .join("")}</url>`
  )
  .join("\n")}
</urlset>`

  res.setHeader("Content-Type", "application/xml; charset=utf-8")
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=3600, stale-while-revalidate=86400"
  )
  res.end(body)
  return { props: {} }
}

const Sitemap = () => null
export default Sitemap
