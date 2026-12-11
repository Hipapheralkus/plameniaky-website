// src/components/Card.tsx
import type { ReactNode } from 'react';
import LazyImage from './LazyImage';

interface CardProps {
  title?: string;
  image?: string;
  imageAlt?: string;
  children: ReactNode;
  className?: string;
  footer?: ReactNode;
}

/**
 * Reusable Card component for consistent card layouts
 */
const Card = ({
  title,
  image,
  imageAlt,
  children,
  className = '',
  footer
}: CardProps) => {
  return (
    <div className={`card ${className}`}>
      {image && (
        <div className="card-img">
          {/* Without imageAlt or title the image is decorative: alt="" tells screen readers to skip it. */}
          <LazyImage src={image} alt={imageAlt || title || ''} />
        </div>
      )}
      <div className="card-body">
        {title && <h3 className="card-title">{title}</h3>}
        {children}
      </div>
      {footer && (
        <div className="card-footer">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;