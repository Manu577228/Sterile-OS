import { useEffect, useState } from 'react';
import { loadFont, type FontName } from '../config/fonts';

type FontStatus = 'loading' | 'ready' | 'error';

export function useFont(name: FontName): FontStatus {
  const [result, setResult] = useState<{
    name: FontName;
    status: FontStatus;
  }>({
    name,
    status: 'loading',
  });

  useEffect(() => {
    let active = true;

    loadFont(name)
      .then(() => {
        if (active) {
          setResult({ name, status: 'ready' });
        }
      })
      .catch(() => {
        if (active) {
          setResult({ name, status: 'error' });
        }
      });

    return () => {
      active = false;
    };
  }, [name]);

  return result.name === name ? result.status : 'loading';
}
