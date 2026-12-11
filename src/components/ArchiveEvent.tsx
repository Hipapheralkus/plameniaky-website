// src/components/ArchiveEvent.tsx
import { useState } from 'react';
import LazyImage from './LazyImage';
import LightboxGallery from './LightboxGallery';
import { createThumbPath } from '../utils/imagePaths';
import type { ArchiveEventData } from '../types/content';
import './ArchiveEvent.css';

interface ArchiveEventProps {
  event: ArchiveEventData;
  /** Receives the tag as stored in the data, including the leading '#'. */
  onTagClick?: (tag: string) => void;
}

const ArchiveEvent = ({ event, onTagClick }: ArchiveEventProps) => {
  const { title, date, description, gallery, tags } = event;
  
  // State for lightbox
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [initialImageIndex, setInitialImageIndex] = useState(0);

  const handleTagClick = (tag: string) => {
    if (onTagClick) {
      onTagClick(tag);
    }
  };

  // Handle image click to open lightbox
  const handleImageClick = (index: number) => {
    setInitialImageIndex(index);
    setLightboxOpen(true);
  };

  return (
    <div className="event-card">
      <div className="event-card-header">
        <h3>{title}</h3>
        <span className="event-date">{date}</span>
      </div>
      
      <div className="event-card-content">
        <p>{description}</p>
        
        {gallery && gallery.length > 0 && (
          <div className="event-card-gallery">
            {gallery.map((imgSrc, index) => (
              <div 
                key={index} 
                className="gallery-image"
                onClick={() => handleImageClick(index)}
                role="button"
                tabIndex={0}
                aria-label={`Zobraziť fotografiu ${index + 1} v plnej veľkosti`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleImageClick(index);
                  }
                }}
              >
                <LazyImage 
                  src={createThumbPath(imgSrc)} 
                  alt={`${title} photo ${index + 1}`} 
                />
              </div>
            ))}
          </div>
        )}
      </div>
      
      {tags && tags.length > 0 && (
        <div className="event-card-tags">
          {tags.map(tag => {
            const tagName = tag.startsWith('#') ? tag.substring(1) : tag;
            return (
              <button 
                key={tagName} 
                className="event-tag"
                onClick={() => handleTagClick(tag)}
              >
                #{tagName}
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox Gallery Component - use original full-size images */}
      {gallery && gallery.length > 0 && (
        <LightboxGallery
          images={gallery} // Original full-size images
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          initialIndex={initialImageIndex}
        />
      )}
    </div>
  );
};

export default ArchiveEvent;