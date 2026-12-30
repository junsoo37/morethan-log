import dynamic from "next/dynamic"
import Image from "next/image"
import Link from "next/link"
import { Block, ExtendedRecordMap } from "notion-types"
import { defaultMapImageUrl } from "notion-utils"
// Imported statically so the post body is in the server HTML for crawlers that
// don't run JavaScript (most AI search bots, Naver's Yeti) and is ready on the
// client at hydration.
import { NotionRenderer as _NotionRenderer } from "react-notion-x"
import useScheme from "src/hooks/useScheme"
import usePostsQuery from "src/hooks/usePostsQuery"

// core styles shared by all of react-notion-x (required)
import "react-notion-x/src/styles.css"

// used for code syntax highlighting (optional)
import "prismjs/themes/prism-tomorrow.css"

// used for rendering equations (optional)

import "katex/dist/katex.min.css"
import { FC } from "react"
import styled from "@emotion/styled"

const Code = dynamic(() =>
  import("react-notion-x/build/third-party/code").then(async (m) => {
    await Promise.all([
      import("prismjs/components/prism-markup-templating.js"),
      import("prismjs/components/prism-markup.js"),
      import("prismjs/components/prism-bash.js"),
      import("prismjs/components/prism-c.js"),
      import("prismjs/components/prism-cpp.js"),
      import("prismjs/components/prism-csharp.js"),
      import("prismjs/components/prism-docker.js"),
      import("prismjs/components/prism-java.js"),
      import("prismjs/components/prism-js-templates.js"),
      import("prismjs/components/prism-coffeescript.js"),
      import("prismjs/components/prism-diff.js"),
      import("prismjs/components/prism-git.js"),
      import("prismjs/components/prism-go.js"),
      import("prismjs/components/prism-graphql.js"),
      import("prismjs/components/prism-handlebars.js"),
      import("prismjs/components/prism-less.js"),
      import("prismjs/components/prism-makefile.js"),
      import("prismjs/components/prism-markdown.js"),
      import("prismjs/components/prism-objectivec.js"),
      import("prismjs/components/prism-ocaml.js"),
      import("prismjs/components/prism-python.js"),
      import("prismjs/components/prism-reason.js"),
      import("prismjs/components/prism-rust.js"),
      import("prismjs/components/prism-sass.js"),
      import("prismjs/components/prism-scss.js"),
      import("prismjs/components/prism-solidity.js"),
      import("prismjs/components/prism-sql.js"),
      import("prismjs/components/prism-stylus.js"),
      import("prismjs/components/prism-swift.js"),
      import("prismjs/components/prism-wasm.js"),
      import("prismjs/components/prism-yaml.js"),
    ])
    return m.Code
  })
)

const Collection = dynamic(() =>
  import("react-notion-x/build/third-party/collection").then(
    (m) => m.Collection
  )
)

// react-notion-x also renders a post's own database properties (thumbnail,
// tags, ...) through Collection, above the body. They are hidden on the page
// and their server and client markup differ, which breaks hydration, so
// only real inline databases are rendered.
const CollectionBlock: typeof Collection = (props: any) =>
  props.block?.type === "page" ? null : <Collection {...props} />
const Equation = dynamic(() =>
  import("react-notion-x/build/third-party/equation").then((m) => m.Equation)
)
const Pdf = dynamic(
  () => import("react-notion-x/build/third-party/pdf").then((m) => m.Pdf),
  {
    ssr: false,
  }
)
const Modal = dynamic(
  () => import("react-notion-x/build/third-party/modal").then((m) => m.Modal),
  {
    ssr: false,
  }
)

const normalizeId = (id: string) => id.replace(/-/g, "")

// Body images are served from this site through the image optimizer: Notion's
// image host disallows Googlebot in its robots.txt, and its originals are
// multi-MB files.
const mapImageUrl = (url: string | undefined, block: Block) => {
  const src = defaultMapImageUrl(url, block)
  return src?.startsWith("https://www.notion.so/image/")
    ? `/_next/image?url=${encodeURIComponent(src)}&w=1080&q=75`
    : src
}

type Props = {
  recordMap: ExtendedRecordMap
}

const NotionRenderer: FC<Props> = ({ recordMap }) => {
  const [scheme] = useScheme()
  const posts = usePostsQuery()

  // A mention of another post links to that post on this site; other Notion
  // pages link to Notion.
  const mapPageUrl = (id: string) => {
    const post = posts.find((p) => normalizeId(p.id) === normalizeId(id))
    return post ? `/${post.slug}` : `https://www.notion.so/${normalizeId(id)}`
  }

  return (
    <StyledWrapper>
      <_NotionRenderer
        darkMode={scheme === "dark"}
        recordMap={recordMap}
        components={{
          Code,
          Collection: CollectionBlock,
          Equation,
          Modal,
          Pdf,
          nextImage: Image,
          nextLink: Link,
        }}
        mapPageUrl={mapPageUrl}
        mapImageUrl={mapImageUrl}
      />
    </StyledWrapper>
  )
}

export default NotionRenderer

const StyledWrapper = styled.div`
  /* // TODO: why render? */
  .notion-collection-page-properties {
    display: none !important;
  }
  .notion-page {
    padding: 0;
  }
  // Body text is 16px with 28px lines, close to Naver Blog (16px / 1.8).
  // Paragraphs sit one text size apart, clearly wider than the space between
  // wrapped lines, so each one reads as its own block on a phone.
  .notion {
    font-size: 16px;
    line-height: 1.75;
  }
  // Korean wraps between words instead of inside them; a long URL can still
  // break anywhere.
  .notion-text,
  .notion-h,
  .notion-quote,
  .notion-list li {
    word-break: keep-all;
    overflow-wrap: anywhere;
  }
  .notion-text {
    margin: 0 0 1rem;
    padding: 0 2px;
  }
  // An empty Notion line adds one more paragraph gap, not a full text line.
  .notion-blank {
    min-height: 0;
    height: 1rem;
    margin: 0;
    padding: 0;
  }
  .notion-h {
    line-height: 1.4;
  }
  .notion-h1 {
    font-size: 1.625rem;
    margin: 2.25rem 0 0.75rem;
  }
  .notion-h2 {
    font-size: 1.375rem;
    margin: 2rem 0 0.75rem;
  }
  .notion-h3 {
    font-size: 1.1875rem;
    margin: 1.5rem 0 0.5rem;
  }
  .notion-quote {
    font-size: 1.0625rem;
    margin: 0.5rem 0 1.5rem;
  }
  .notion-list {
    margin: 0 0 0.5rem;
    padding-top: 0;
    padding-bottom: 0;
  }
  .notion-list li {
    padding: 0;
  }
  .notion-list + .notion-text {
    margin-top: 1rem;
  }
  .notion-asset-wrapper {
    margin: 0.5rem 0 1.5rem;
  }
  .notion-hr {
    margin: 1rem 0 2rem;
  }
  // Gray asides at 4.5:1 contrast on the white page.
  .notion:not(.dark-mode) .notion-gray {
    color: #757470;
  }
`
