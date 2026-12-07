import Link from "next/link"
import { CONFIG } from "site.config"
import { formatDate } from "src/libs/utils"
import Tag from "../../../components/Tag"
import { TPost } from "../../../types"
import Image from "next/image"
import styled from "@emotion/styled"

type Props = {
  data: TPost
  // The first card's thumbnail is the feed's largest above-the-fold image.
  priority?: boolean
}

const PostCard: React.FC<Props> = ({ data, priority = false }) => {
  return (
    <StyledWrapper href={`/${data.slug}`} locale={false}>
      <article>
        {data.thumbnail && (
          <div className="thumbnail">
            <Image
              src={data.thumbnail}
              fill
              priority={priority}
              sizes="(max-width: 768px) 100vw, 640px"
              alt={data.title}
              css={{ objectFit: "cover" }}
            />
          </div>
        )}
        <div className="content">
          <header className="top">
            <h2>{data.title}</h2>
          </header>
          <div className="meta">
            <div className="date">
              {formatDate(
                data?.date?.start_date || data.createdTime,
                CONFIG.lang
              )}
            </div>
            {data.tags &&
              data.tags.map((tag: string, idx: number) => (
                <Tag key={idx}>{tag}</Tag>
              ))}
          </div>
        </div>
      </article>
    </StyledWrapper>
  )
}

export default PostCard

const StyledWrapper = styled(Link)`
  article {
    overflow: hidden;
    position: relative;
    margin-bottom: 1.75rem;
    border-radius: 1rem;
    background-color: ${({ theme }) =>
      theme.scheme === "light" ? "white" : theme.colors.gray4};
    transition-property: box-shadow;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    transition-duration: 300ms;

    @media (min-width: 768px) {
      margin-bottom: 2rem;
    }

    :hover {
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
        0 4px 6px -2px rgba(0, 0, 0, 0.05);
    }
    > .thumbnail {
      position: relative;
      width: 100%;
      background-color: ${({ theme }) => theme.colors.gray2};
      // About 2.2:1, so a phone screen holds roughly three cards.
      padding-bottom: 45%;

      @media (min-width: 1024px) {
        padding-bottom: 40%;
      }
    }
    > .content {
      padding: 0.75rem 1rem 0.875rem;
      > .top {
        display: flex;
        flex-direction: column;
        justify-content: space-between;

        @media (min-width: 768px) {
          flex-direction: row;
          align-items: baseline;
        }
        h2 {
          margin-bottom: 0.25rem;
          font-size: 1.125rem;
          line-height: 1.75rem;
          font-weight: 500;

          cursor: pointer;

          @media (min-width: 768px) {
            font-size: 1.25rem;
            line-height: 1.75rem;
          }
        }
      }
      > .meta {
        display: flex;
        gap: 0.5rem;
        align-items: center;
        .date {
          margin-right: 0.25rem;
          font-size: 0.875rem;
          line-height: 1.25rem;
          color: ${({ theme }) => theme.colors.gray10};
        }
      }
    }
  }
`
