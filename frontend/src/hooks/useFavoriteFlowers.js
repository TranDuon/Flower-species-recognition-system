import { useCallback, useMemo, useState } from "react";
import {
  loadFavorites,
  toggleFavorite as toggleFavoriteSvc,
  removeFavoriteById,
  favoriteFingerprint,
} from "../services/favoriteFlowersService";

/** @typedef {import("../services/favoriteFlowersService").FavoriteFlowerItem} FavoriteFlowerItem */

export function useFavoriteFlowers() {
  const [items, setItems] = useState(loadFavorites);

  const refresh = useCallback(() => {
    setItems(loadFavorites());
  }, []);

  const isFavorite = useCallback(
    (partial) => {
      const fp = favoriteFingerprint({
        flower_name: partial.flower_name,
        scientific_name: partial.scientific_name,
        label_raw: partial.label_raw,
      });
      return items.some((x) => favoriteFingerprint(x) === fp);
    },
    [items],
  );

  const toggle = useCallback((partial) => {
    const r = toggleFavoriteSvc(partial);
    setItems(loadFavorites());
    return r;
  }, []);

  const remove = useCallback((id) => {
    const next = removeFavoriteById(id);
    setItems(next);
  }, []);

  return useMemo(
    () => ({ items, isFavorite, toggle, remove, refresh }),
    [items, isFavorite, toggle, remove, refresh],
  );
}
