import { useRouter } from "next/router"
import React, { useEffect, useState } from "react"
import PostCard from "src/routes/Feed/PostList/PostCard"
import usePostsQuery from "src/hooks/usePostsQuery"

type Props = {
  q: string
}

const PostList: React.FC<Props> = ({ q }) => {
  const router = useRouter()
  const data = usePostsQuery()
  // Filtered by language from the first render, so the server HTML of "/"
  // and "/en" lists only that language's posts.
  const [filteredPosts, setFilteredPosts] = useState(() =>
    data.filter((post) => post && post.language === router.locale)
  )

  const currentTag = `${router.query.tag || ``}` || undefined
  const currentOrder = `${router.query.order || ``}` || "desc"
  const currentLanguage = router.locale;

  useEffect(() => {
    setFilteredPosts(() => {
      let newFilteredPosts = data      
      // language
      newFilteredPosts = newFilteredPosts.filter(
        (post) => post && post.language === currentLanguage
      )
      
      // keyword
      newFilteredPosts = newFilteredPosts.filter((post) => {
        const tagContent = post.tags ? post.tags.join(" ") : ""
        const searchContent = post.title + post.summary + tagContent
        return searchContent.toLowerCase().includes(q.toLowerCase())
      })

      // tag
      if (currentTag) {
        newFilteredPosts = newFilteredPosts.filter(
          (post) => post && post.tags && post.tags.includes(currentTag)
        )
      }

      // order
      if (currentOrder !== "desc") {
        newFilteredPosts = newFilteredPosts.reverse()
      }

      return newFilteredPosts
    })
  }, [q, currentTag, currentOrder, currentLanguage, setFilteredPosts])

  return (
    <>
      <div className="my-2">
        {!filteredPosts.length && (
          <p className="text-gray-500 dark:text-gray-300">Nothing! 😺</p>
        )}
        {filteredPosts.map((post, idx) => (
          <PostCard key={post.id} data={post} priority={idx === 0} />
        ))}
      </div>
    </>
  )
}

export default PostList
