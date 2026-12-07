import Detail from "src/routes/Detail"
import { filterPosts } from "src/libs/utils/notion"
import { CONFIG } from "site.config"
import { NextPageWithLayout } from "../types"
import CustomError from "src/routes/Error"
import { getRecordMap, getPosts } from "src/apis"
import MetaConfig from "src/components/MetaConfig"
import { GetStaticProps } from "next"
import { queryKey } from "src/constants/queryKey"
import { dehydrate, QueryClient } from "@tanstack/react-query"
import usePostQuery from "src/hooks/usePostQuery"
import { FilterPostsOptions } from "src/libs/utils/notion/filterPosts"
import { getPostExcerpt } from "src/libs/utils/notion/getPostExcerpt"
import {
  authorPerson,
  findTwinSlug,
  postUrl,
  previewImageUrl,
} from "src/libs/utils/seo"
import { MetaAlternate } from "src/components/MetaConfig"
import { idToUuid } from "notion-utils"

export const maxDuration = 30;

const filter: FilterPostsOptions = {
  acceptStatus: ["Public", "PublicOnDetail"],
  acceptType: ["Paper", "Post", "Page"],
}

export const getStaticPaths = async () => {
  const posts = await getPosts()
  const filteredPost = filterPosts(posts, filter)

  return {
    paths: filteredPost.map((row) => `/${row.slug}`),
    // Unknown slugs render on the server on first request, so every client
    // gets the real post HTML or a real 404 instead of an empty 200 shell.
    fallback: "blocking",
  }
}

export const getStaticProps: GetStaticProps = async (context) => {
  // A client per render, so a page's dehydrated state holds only its own
  // queries instead of every post rendered earlier in the same process.
  const queryClient = new QueryClient()
  const slug = context.params?.slug

  const posts = await getPosts()

  // A reachable Notion always returns the post list, so an empty list means the
  // fetch degraded. Letting the error propagate keeps the last successful render
  // in the ISR cache, where reporting notFound would replace that render with a
  // 404 cached until the next revalidation.
  if (!posts.length) {
    throw new Error(`Notion returned no posts while rendering /${slug}`)
  }

  const feedPosts = filterPosts(posts)
  await queryClient.prefetchQuery(queryKey.posts(), () => feedPosts)

  const detailPosts = filterPosts(posts, filter)
  const postDetail = detailPosts.find((t: any) => t.slug === slug)

  // The slug is genuinely absent from a post list we did receive. Revalidating
  // lets a newly published post recover without a redeploy.
  if (!postDetail) {
    return { notFound: true, revalidate: CONFIG.revalidateTime }
  }

  const recordMap = await getRecordMap(postDetail.id)

  await queryClient.prefetchQuery(queryKey.post(`${slug}`), () => ({
    ...postDetail,
    recordMap,
  }))

  const props: Props = {
    dehydratedState: dehydrate(queryClient),
    lang: postDetail.language ?? "ko",
    description:
      postDetail.summary ||
      getPostExcerpt(recordMap, idToUuid(postDetail.id.replace(/-/g, ""))),
    twinSlug: findTwinSlug(postDetail, detailPosts),
  }

  return {
    props,
    revalidate: CONFIG.revalidateTime,
  }
}

type Props = {
  dehydratedState: unknown
  lang: string
  description: string
  twinSlug: string | null
}

const DetailPage: NextPageWithLayout<Props> = ({
  lang,
  description,
  twinSlug,
}) => {
  const post = usePostQuery()

  if (!post) return <CustomError />

  const date = new Date(
    post.date?.start_date || post.createdTime || ""
  ).toISOString()
  const url = postUrl(post.slug)
  // Notion's last-edited time can precede a publish date set by hand.
  const modified =
    post.lastEditedTime && post.lastEditedTime > date
      ? post.lastEditedTime
      : date
  const image = post.thumbnail
    ? previewImageUrl(post.thumbnail)
    : `${CONFIG.link}${CONFIG.profile.image}`
  const isProfile = post.slug === "about"
  const isPost = post.type[0] === "Post" && !isProfile

  const alternates: MetaAlternate[] = []
  if (twinSlug) {
    const twinUrl = postUrl(twinSlug)
    const koreanUrl = lang === "ko" ? url : twinUrl
    alternates.push(
      { hrefLang: lang, href: url },
      { hrefLang: lang === "ko" ? "en" : "ko", href: twinUrl },
      { hrefLang: "x-default", href: koreanUrl }
    )
  }

  const jsonLd = isProfile
    ? {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        url,
        mainEntity: authorPerson(),
      }
    : isPost
    ? {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description,
        image,
        datePublished: date,
        dateModified: modified,
        inLanguage: lang,
        url,
        mainEntityOfPage: url,
        author: authorPerson(),
      }
    : undefined

  const meta = {
    title: post.title,
    description,
    type: isPost ? ("article" as const) : ("website" as const),
    url,
    lang,
    date,
    modified,
    image,
    author: authorPerson().name,
    alternates,
    jsonLd,
  }

  return (
    <>
      <MetaConfig {...meta} />
      <Detail />
    </>
  )
}

DetailPage.getLayout = (page) => {
  return <>{page}</>
}

export default DetailPage
