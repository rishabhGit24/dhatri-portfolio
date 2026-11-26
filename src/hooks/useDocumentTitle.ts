import { useEffect } from 'react';

/** Sets `<title>` as "<page> · deeeee." */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title ? `${title} · deeeee.` : 'deeeee.';
  }, [title]);
}
