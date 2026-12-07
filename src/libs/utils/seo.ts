import { CONFIG } from "site.config"
import { TPost } from "src/types"

const EN_SUFFIX = "-en"

/**
 * Returns the slug of a post's other-language version, if it exists.
 * English versions share the Korean slug plus an "-en" suffix.
 */
export const findTwinSlug = (post: TPost, posts: TPost[]) => {
  const twinSlug = post.slug.endsWith(EN_SUFFIX)
    ? post.slug.slice(0, -EN_SUFFIX.length)
    : `${post.slug}${EN_SUFFIX}`
  return posts.some((p) => p.slug === twinSlug) ? twinSlug : null
}

export const postUrl = (slug: string) => `${CONFIG.link}/${slug}`

/**
 * Serves a Notion image through Vercel's image optimizer: a stable
 * www.junsoor.com URL at link-preview size, instead of a notion.so URL that
 * redirects several times to a multi-MB original.
 */
export const previewImageUrl = (src: string) =>
  `${CONFIG.link}/_next/image?url=${encodeURIComponent(src)}&w=1200&q=75`

/**
 * The blog's author as one schema.org Person. Every page refers to it by the
 * same @id and name, so search engines treat all posts as written by the same
 * person as the /about profile and the linked social profiles.
 */
export const authorPerson = () => ({
  "@type": "Person",
  "@id": `${CONFIG.link}/about#person`,
  name: "Junsoo Jang",
  alternateName: ["장준수", CONFIG.profile.name],
  url: postUrl("about"),
  image: `${CONFIG.link}${CONFIG.profile.image}`,
  sameAs: [
    CONFIG.profile.linkedin &&
      `https://www.linkedin.com/in/${CONFIG.profile.linkedin}`,
    CONFIG.profile.github && `https://github.com/${CONFIG.profile.github}`,
    CONFIG.profile.instagram &&
      `https://www.instagram.com/${CONFIG.profile.instagram}`,
  ].filter(Boolean),
})
