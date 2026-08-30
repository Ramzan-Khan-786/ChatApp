import { useMemo } from 'react';
import './Avatar.css';

const SIZES = {
  sm: 'avatar--sm',
  md: 'avatar--md',
  lg: 'avatar--lg',
  xl: 'avatar--xl',
};

function getInitials(name, fallback = '?') {
  if (!name) return fallback;
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return initials || fallback;
}

export function Avatar({ src, name, size = 'md', isOnline = false, className = '' }) {
  const sizeClass = SIZES[size] || SIZES.md;
  const initials = useMemo(() => getInitials(name || ''), [name]);

  return (
    <span className={`avatar ${sizeClass} ${className}`.trim()}>
      {src ? (
        <img className="avatar__image" src={src} alt={name || 'Avatar'} />
      ) : (
        <span className="avatar__initials">{initials}</span>
      )}
      {isOnline && <span className="avatar__status" aria-label="Online" />}
    </span>
  );
}

export default Avatar;
