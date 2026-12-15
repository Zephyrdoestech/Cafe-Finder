import { useEffect, useState } from 'react';

export default function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const update = () => setNow(new Date());
    const onVisibility = () => {
      if (document.visibilityState === 'visible') update();
    };
    const timer = setInterval(update, 60000);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
  return now;
}
