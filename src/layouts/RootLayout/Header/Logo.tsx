import Link from "next/link"
import { CONFIG } from "site.config"
import styled from "@emotion/styled"
import usePageLanguage from "src/hooks/usePageLanguage"

const Logo = () => {
  const { language } = usePageLanguage()
  return (
    <StyledWrapper
      href={language === "en" ? "/en" : "/"}
      locale={false}
      aria-label={CONFIG.blog.title}
    >
      {CONFIG.blog.title}
    </StyledWrapper>
  )
}

export default Logo

const StyledWrapper = styled(Link)``
