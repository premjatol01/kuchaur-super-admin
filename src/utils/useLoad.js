import { useCallback, useEffect, useRef, useState } from "react";

/** Loads data when `load` changes. Keep `load` stable (useCallback). Late answers are ignored. */
export function useLoad(load) {
  const [state, setState] = useState({ data: null, error: "", loading: true });
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const turn = ++latest.current;
    setState((s) => ({ ...s, loading: true, error: "" }));
    try {
      const data = await load();
      if (turn === latest.current) setState({ data, error: "", loading: false });
    } catch (err) {
      if (turn === latest.current) setState((s) => ({ ...s, error: err.message || "Something went wrong", loading: false }));
    }
  }, [load]);

  useEffect(() => {
    reload();
    return () => {
      latest.current += 1;
    };
  }, [reload]);

  return { ...state, reload };
}
