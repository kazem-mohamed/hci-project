import { useLocation } from 'react-router-dom';

export function useProductPath() {
  const { pathname } = useLocation();
  const prefix = pathname.startsWith('/explore/') ? '/explore' : '';
  return (path: string) => `${prefix}${path}`;
}
