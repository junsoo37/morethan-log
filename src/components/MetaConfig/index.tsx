import { CONFIG } from "site.config"
import Head from "next/head"

export type MetaAlternate = {
  hrefLang: string
  href: string
}

export type MetaConfigProps = {
  title: string
  description: string
  type: "website" | "article"
  url: string
  lang: string
  date?: string
  modified?: string
  image?: string
  author?: string
  alternates?: MetaAlternate[]
  jsonLd?: object
}

const OG_LOCALES: Record<string, string> = { ko: "ko_KR", en: "en_US" }

const MetaConfig: React.FC<MetaConfigProps> = (props) => {
  const documentTitle =
    props.title === CONFIG.blog.title
      ? props.title
      : `${props.title} | ${CONFIG.blog.title}`

  return (
    <Head>
      <title>{documentTitle}</title>
      <meta name="robots" content="max-image-preview:large" />
      <meta charSet="UTF-8" />
      <meta name="description" content={props.description} />
      <link rel="canonical" href={props.url} />
      {props.alternates?.map((alternate) => (
        <link
          key={alternate.hrefLang}
          rel="alternate"
          hrefLang={alternate.hrefLang}
          href={alternate.href}
        />
      ))}
      {/* og */}
      <meta property="og:type" content={props.type} />
      <meta property="og:site_name" content={CONFIG.blog.title} />
      <meta property="og:title" content={props.title} />
      <meta property="og:description" content={props.description} />
      <meta property="og:url" content={props.url} />
      <meta property="og:locale" content={OG_LOCALES[props.lang] ?? "ko_KR"} />
      {props.image && <meta property="og:image" content={props.image} />}
      {/* twitter */}
      <meta name="twitter:title" content={props.title} />
      <meta name="twitter:description" content={props.description} />
      <meta name="twitter:card" content="summary_large_image" />
      {props.image && <meta name="twitter:image" content={props.image} />}
      {/* post */}
      {props.type === "article" && (
        <>
          <meta property="article:published_time" content={props.date} />
          {props.modified && (
            <meta property="article:modified_time" content={props.modified} />
          )}
          <meta
            property="article:author"
            content={props.author ?? CONFIG.profile.name}
          />
        </>
      )}
      {props.jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            // "<" is escaped so post text can never close the script tag.
            __html: JSON.stringify(props.jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
    </Head>
  )
}

export default MetaConfig
