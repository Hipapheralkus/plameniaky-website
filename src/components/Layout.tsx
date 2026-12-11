// src/components/Layout.tsx
import React from 'react';
import type { ReactNode } from 'react';
import Navbar from './navbar';
import Footer from './Footer';
import type { ContentWidth, Spacing } from '../types/layout';
import './Layout.css';

interface LayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  noHeader?: boolean;
  headerBgClass?: string;
  width?: ContentWidth;
  spacing?: Spacing;
  fluid?: boolean;
}

/**
 * True for <Section> elements: compares the component's name or displayName,
 * exactly like the former inline JS check (Section sets displayName, so the
 * match survives minification). Non-component types (host tags, fragments)
 * never match.
 */
function isSectionElement(child: ReactNode): boolean {
  if (!React.isValidElement(child)) return false;
  const type: unknown = child.type;
  if (typeof type !== 'function' && (typeof type !== 'object' || type === null)) return false;
  return ('name' in type && type.name === 'Section') || ('displayName' in type && type.displayName === 'Section');
}

/**
 * Enhanced layout component that provides consistent structure for all pages
 * with support for different widths and content containers
 *
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Page content
 * @param {string} props.title - Page title for the header
 * @param {string} props.subtitle - Optional subtitle for the header
 * @param {boolean} props.noHeader - Whether to hide the page header
 * @param {string} props.headerBgClass - Optional custom class for header background
 * @param {string} props.width - Content width: 'normal', 'wide', 'extra-wide', 'full'
 * @param {string} props.spacing - Spacing between sections: 'normal', 'small', 'large'
 * @param {boolean} props.fluid - Whether to use fluid container instead of fixed width
 */
const Layout = ({
  children,
  title,
  subtitle,
  noHeader = false,
  headerBgClass = '',
  width = 'normal',
  spacing = 'normal',
  fluid = false
}: LayoutProps) => {
  // The document title is set per page by PageLayout.

  // Determine the content container class based on width prop
  let contentContainerClass = 'content-container';

  if (width === 'wide') {
    contentContainerClass += ' section-wide';
  } else if (width === 'extra-wide') {
    contentContainerClass += ' section-extra-wide';
  } else if (width === 'full') {
    contentContainerClass += ' section-full-width';
  } else if (width === 'narrow') {
    contentContainerClass += ' section-narrow';
  }

  // Add fluid class if needed
  if (fluid) {
    contentContainerClass += ' container-fluid';
  }

  // Determine spacing class
  let spacingClass = '';
  if (spacing === 'small') {
    spacingClass = 'section-small-padding';
  } else if (spacing === 'large') {
    spacingClass = 'section-large-padding';
  } else if (spacing === 'none') {
    spacingClass = 'section-no-padding';
  }

  return (
    <div className="page">
      <Navbar />

      {!noHeader && (
        <header className={`page-header ${headerBgClass}`}>
          <div className="container">
            <div className="content-container">
              <h1>{title}</h1>
              {subtitle && <h2>{subtitle}</h2>}
            </div>
          </div>
        </header>
      )}

      <main className={`page-content ${spacingClass}`}>
        {React.Children.map(children, child => {
          // If the child is a Section component, don't wrap it
          if (isSectionElement(child)) {
            return child;
          }

          // Otherwise, wrap in a container for consistent styling
          return (
            <div className="container">
              <div className={contentContainerClass}>
                {child}
              </div>
            </div>
          );
        })}
      </main>

      <Footer />
    </div>
  );
};

export default Layout;