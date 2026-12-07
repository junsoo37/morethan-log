import Feed from "src/routes/Feed"
import { CONFIG } from "../../site.config"
import { NextPageWithLayout } from "../types"
import { getPosts } from "../apis"
import MetaConfig from "src/components/MetaConfig"
import { queryKey } from "src/constants/queryKey"
import { GetStaticProps } from "next"
import { dehydrate, QueryClient } from "@tanstack/react-query"
import { filterPosts } from "src/libs/utils/notion"
import { authorPerson } from "src/libs/utils/seo"

export const maxDuration = 30;

export const getStaticProps: GetStaticProps = async ({ locale }) => {
  // A client per render, so a page's dehydrated state holds only its own
  // queries instead of every post rendered earlier in the same process.
  const queryClient = new QueryClient()
  const posts = filterPosts(await getPosts())
  await queryClient.prefetchQuery(queryKey.posts(), () => posts)

  return {
    props: {
      dehydratedState: dehydrate(queryClient),
      lang: locale ?? "ko",
    },
    revalidate: CONFIG.revalidateTime,
  }
}

type Props = {
  lang: string
}

const FeedPage: NextPageWithLayout<Props> = ({ lang }) => {
  // The Korean feed lives at "/" and the English feed at "/en".
  const koreanUrl = CONFIG.link
  const englishUrl = `${CONFIG.link}/en`
  const meta = {
    title: CONFIG.blog.title,
    description: CONFIG.blog.description,
    type: "website" as const,
    url: lang === "en" ? englishUrl : koreanUrl,
    image: `${CONFIG.link}${CONFIG.profile.image}`,
    lang,
    alternates: [
      { hrefLang: "ko", href: koreanUrl },
      { hrefLang: "en", href: englishUrl },
      { hrefLang: "x-default", href: koreanUrl },
    ],
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: CONFIG.blog.title,
      url: koreanUrl,
      inLanguage: ["ko", "en"],
      author: authorPerson(),
    },
  }

  return (
    <>
      <MetaConfig {...meta} />
      <Feed />
    </>
  )
}

export default FeedPage
