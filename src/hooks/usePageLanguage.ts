import { useRouter } from "next/router"
import usePostsQuery from "./usePostsQuery"

/**
 * The language of the page being viewed. Posts are served without a locale
 * prefix ("/x-en" is English), so a post's language comes from the post
 * itself; other pages follow the "/en" locale prefix.
 */
const usePageLanguage = () => {
  const router = useRouter()
  const posts = usePostsQuery()
  const slug = router.query.slug
  const post =
    typeof slug === "string" ? posts.find((p) => p.slug === slug) : undefined
  const language: "ko" | "en" = post
    ? post.language === "en"
      ? "en"
      : "ko"
    : router.locale === "en"
    ? "en"
    : "ko"

  return { language, post, posts }
}

export default usePageLanguage
