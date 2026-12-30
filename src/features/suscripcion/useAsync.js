import { useEffect, useState } from 'react';

export function useAsync(load) {
  const [state, setState] = useState({ loading: true, data: null, error: '' });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let live = true;
    load()
      .then((r) => live && setState({ loading: false, data: r?.data ?? null, error: '' }))
      .catch((err) => live && setState({ loading: false, data: null, error: err.message }));
    return () => { live = false; };
  }, [version]); // eslint-disable-line react-hooks/exhaustive-deps
  return { ...state, reload: () => setVersion((v) => v + 1) };
}
