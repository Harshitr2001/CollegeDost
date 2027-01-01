import { useEffect } from 'react';

export const usePageTitle = title => {
  useEffect(() => {
    document.title = title ? `${title} | College Dost` : 'College Dost';
  }, [title]);
};
