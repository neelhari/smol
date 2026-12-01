import React from 'react';

/**
 * Renders an editorial heading where text wrapped in *asterisks*
 * is italicized in Cormorant Garamond, e.g. "Curated *Categories*".
 */
export function renderEditorialTitle(text = '') {
  if (!text) return null;
  const parts = String(text).split(/(\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <span key={idx} className="italic">
          {part.slice(1, -1)}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}
