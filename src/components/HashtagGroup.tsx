// src/components/HashtagGroup.tsx
import Hashtag from './Hashtag';
import './Hashtag.css';

interface HashtagGroupProps {
  /** Tag names, with or without the leading '#'. */
  tags: string[];
  showAll?: boolean;
  activeTag?: string | null;
  /** Receives the original tag, or null for the "All" button. */
  onTagClick?: ((tag: string | null) => void) | null;
  baseUrl?: string | null;
}

/**
 * Component to render a group of hashtags with consistent styling
 * * @param {Object} props - Component props
 * @param {Array} props.tags - Array of tag names (without # symbol)
 * @param {boolean} props.showAll - Whether to show an "All" button
 * @param {string} props.activeTag - Currently active/selected tag
 * @param {function} props.onTagClick - Handler for tag clicks
 * @param {string} props.baseUrl - Base URL for tag links (optional)
 */
const HashtagGroup = ({
  tags,
  showAll = true,
  activeTag = null,
  onTagClick = null,
  baseUrl = null
}: HashtagGroupProps) => {
  // Helper to clean up tag names (remove # if present)
  const cleanTag = (tag: string) => tag.startsWith('#') ? tag.substring(1) : tag;

  // Normalize activeTag
  const normalizedActiveTag = activeTag ? cleanTag(activeTag) : null;

  return (
    <div className="hashtags-container">
      {showAll && (
        <Hashtag
          tag="všetky" // Assuming 'všetky' is the text for the "All" tag
          active={normalizedActiveTag === null}
          onClick={() => onTagClick && onTagClick(null)} // Pass null for "All"
          to={baseUrl}
        />
      )}

      {tags.map(tag => {
        const tagName = cleanTag(tag);
        return (
          <Hashtag
            key={tagName}
            tag={tagName}
            active={tagName === normalizedActiveTag}
            onClick={() => onTagClick && onTagClick(tag)} // Pass the original tag with # if needed by handler
            to={baseUrl && tagName !== 'všetky' ? `${baseUrl}/${tagName}` : null} // Avoid creating link for 'všetky' if it's in tags array
          />
        );
      })}
    </div>
  );
};

export default HashtagGroup;