import React from 'react';
import { User, UserSummary } from '../../types';

interface Props {
  user: User | UserSummary | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
}

const Avatar: React.FC<Props> = ({ user, size = 'md', className = '' }) => {
  const initials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase()
    : '?';
  const pic = (user as any)?.profilePicture;

  if (pic) {
    return (
      <img
        src={pic.startsWith('http') ? pic : `http://localhost:8080/api${pic}`}
        alt={initials}
        className={`avatar avatar-${size} ${className}`}
      />
    );
  }
  return (
    <div className={`avatar avatar-${size} ${className}`}>{initials}</div>
  );
};

export default Avatar;
