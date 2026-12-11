// Shapes of the static content arrays defined inside the page components.

/** One past event in the archive (Čo máme za sebou). */
export interface ArchiveEventData {
  title: string;
  date: string;
  description: string;
  /** Full-size image paths; thumbnails are derived with createThumbPath(). */
  gallery?: string[];
  /** Tags including the leading '#'. */
  tags?: string[];
}

/** A Font Awesome icon name (without the fa- prefix) and the link it opens. */
export interface SocialLink {
  icon: string;
  url: string;
}

/** A person shown in a "team" grid. */
export interface TeamMember {
  id: number;
  name: string;
  position: string;
  photo: string;
  bio?: string;
  social?: SocialLink[];
}
