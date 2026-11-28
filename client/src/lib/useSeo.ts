import { useEffect } from 'react';
import { useSettings } from '../context/SiteContext';

export function useSeo(title?: string, description?: string) {
  const s = useSettings();
  useEffect(() => {
    const base = s?.seo?.title || 'البراء للطاقة الشمسية';
    document.title = title ? `${title} | ${s?.company?.name || 'البراء للطاقة الشمسية'}` : base;
    const desc = description || s?.seo?.description;
    if (desc) document.querySelector('meta[name="description"]')?.setAttribute('content', desc);
  }, [title, description, s]);
}
