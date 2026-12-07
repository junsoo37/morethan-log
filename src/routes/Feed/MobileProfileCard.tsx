import { CONFIG } from "site.config"
import Image from "next/image"
import Link from "next/link"
import React from "react"
import styled from "@emotion/styled"

type Props = {
  className?: string
}

const MobileProfileCard: React.FC<Props> = () => {
  return (
    <StyledWrapper href="/about" locale={false}>
      <Image
        src={CONFIG.profile.image}
        width={44}
        height={44}
        css={{ borderRadius: "9999px", objectFit: "cover" }}
        alt={CONFIG.profile.name}
      />
      <div className="text">
        <div className="name">{CONFIG.profile.name}</div>
        <div className="bio">{CONFIG.profile.bio}</div>
      </div>
    </StyledWrapper>
  )
}

export default MobileProfileCard

const StyledWrapper = styled(Link)`
  display: flex;
  gap: 0.75rem;
  align-items: center;
  margin: 0.5rem 0 1rem;

  @media (min-width: 1024px) {
    display: none;
  }

  > .text {
    min-width: 0;
    > .name {
      font-size: 1rem;
      line-height: 1.375rem;
      font-weight: 700;
    }
    > .bio {
      overflow: hidden;
      font-size: 0.875rem;
      line-height: 1.25rem;
      color: ${({ theme }) => theme.colors.gray11};
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }
`
