import { useCallback, useMemo, useState } from "react";
import {
  clearHistory,
  deleteHistoryEntry,
  loadHistory,
  pushHistoryEntry,
} from "../services/predictionHistoryService";

export function usePredictionHistory() {
  const [items, setItems] = useState(loadHistory);

  const refresh = useCallback(() => {
    setItems(loadHistory());
  }, []);

  const append = useCallback((partial) => {
    const next = pushHistoryEntry(partial);
    setItems(next);
  }, []);

  const remove = useCallback((id) => {
    const next = deleteHistoryEntry(id);
    setItems(next);
  }, []);

  const clear = useCallback(() => {
    clearHistory();
    setItems([]);
  }, []);

  const value = useMemo(
    () => ({ items, append, remove, clear, refresh }),
    [items, append, remove, clear, refresh],
  );

  return value;
}
