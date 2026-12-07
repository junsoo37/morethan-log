import styled from "@emotion/styled"
import React, { useState } from "react"
import { AiOutlineClose, AiOutlineSearch } from "react-icons/ai"
import TagList from "./TagList"

type Props = {
  q: string
  onChangeQ: (q: string) => void
}

/**
 * The phone and tablet feed controls in one row: tag chips with a search icon
 * that swaps the row for a search field. Closing the field clears the search.
 */
const MobileFeedControls: React.FC<Props> = ({ q, onChangeQ }) => {
  const [isSearching, setSearching] = useState(false)

  const closeSearch = () => {
    onChangeQ("")
    setSearching(false)
  }

  return (
    <StyledWrapper>
      {isSearching ? (
        <div className="search">
          <AiOutlineSearch className="icon" aria-hidden />
          <input
            type="text"
            placeholder="Search Keyword..."
            aria-label="Search posts"
            value={q}
            onChange={(e) => onChangeQ(e.target.value)}
            autoFocus
          />
          <button type="button" aria-label="Close search" onClick={closeSearch}>
            <AiOutlineClose />
          </button>
        </div>
      ) : (
        <div className="row">
          <div className="tags">
            <TagList />
          </div>
          <button
            type="button"
            aria-label="Search posts"
            onClick={() => setSearching(true)}
          >
            <AiOutlineSearch />
          </button>
        </div>
      )}
    </StyledWrapper>
  )
}

export default MobileFeedControls

const StyledWrapper = styled.div`
  display: block;
  margin-bottom: 1rem;

  @media (min-width: 1024px) {
    display: none;
  }

  button {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 2.25rem;
    height: 2.25rem;
    border-radius: 9999px;
    font-size: 1.125rem;
    color: ${({ theme }) => theme.colors.gray11};
    cursor: pointer;

    :hover {
      background-color: ${({ theme }) => theme.colors.gray4};
    }
  }

  > .row {
    display: flex;
    gap: 0.25rem;
    align-items: center;

    > .tags {
      flex: 1;
      min-width: 0;

      .list {
        margin-bottom: 0;
      }
    }
  }

  > .search {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    height: 2.75rem;
    padding: 0 0.25rem 0 1rem;
    border-radius: 1rem;
    background-color: ${({ theme }) => theme.colors.gray4};

    > .icon {
      flex-shrink: 0;
      color: ${({ theme }) => theme.colors.gray10};
    }

    > input {
      flex: 1;
      min-width: 0;
      background: transparent;
      outline-style: none;
    }
  }
`
