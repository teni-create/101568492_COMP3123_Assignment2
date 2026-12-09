import { useState } from 'react';
import { API_ORIGIN } from '../api/client.js';

export default function EmployeeAvatar({ employee, large = false }) {
  const [failed, setFailed] = useState(false);
  const src = employee?.profile_picture
    ? (employee.profile_picture.startsWith('http') ? employee.profile_picture : `${API_ORIGIN}${employee.profile_picture}`)
    : '';
  if (src && !failed) return <img className={`employee-avatar${large ? ' employee-avatar-large' : ''}`} src={src} alt={`${employee.first_name} ${employee.last_name}`} onError={() => setFailed(true)} />;
  const initials = `${employee?.first_name?.[0] || ''}${employee?.last_name?.[0] || ''}`.toUpperCase() || '—';
  return <span className={`employee-avatar avatar-fallback${large ? ' employee-avatar-large' : ''}`} aria-label="No profile picture">{initials}</span>;
}
