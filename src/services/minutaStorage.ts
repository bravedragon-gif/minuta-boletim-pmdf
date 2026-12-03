import { DEFAULT_MINUTA_METADATA } from '../data/formConfig';
import type {
  MinutaMetadata,
  PublicacaoItem,
  SavedMinuta,
  ThemeMode,
} from '../types/minuta';

const STORAGE_KEY_COLLECTION = 'pmdf_minutas_collection_v2';
const STORAGE_KEY_ACTIVE_ID = 'pmdf_minutas_active_id_v2';
const STORAGE_KEY_LEGACY_ITEMS = 'pmdf_minuta_items_v1';
const STORAGE_KEY_LEGACY_META = 'pmdf_minuta_meta_v1';
const STORAGE_KEY_THEME = 'pmdf_minuta_theme_v1';

export function createSavedMinuta(
  metadata: MinutaMetadata = DEFAULT_MINUTA_METADATA,
  items: PublicacaoItem[] = []
): SavedMinuta {
  return {
    id: `minuta-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    updatedAt: new Date().toISOString(),
    metadata: { ...metadata },
    items: [...items],
  };
}

export function loadMinutaCollection(): {
  minutas: SavedMinuta[];
  activeId: string;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_COLLECTION);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const storedActive = localStorage.getItem(STORAGE_KEY_ACTIVE_ID);
        const activeId =
          storedActive && parsed.some((m: SavedMinuta) => m.id === storedActive)
            ? storedActive
            : parsed[0].id;
        return { minutas: parsed, activeId };
      }
    }
  } catch {
    // fall through to migration / default
  }

  // Migração automática do formato v1
  let legacyItems: PublicacaoItem[] = [];
  let legacyMeta: MinutaMetadata = { ...DEFAULT_MINUTA_METADATA };

  try {
    const rawItems = localStorage.getItem(STORAGE_KEY_LEGACY_ITEMS);
    if (rawItems) {
      const parsed = JSON.parse(rawItems);
      if (Array.isArray(parsed)) legacyItems = parsed;
    }
  } catch {
    // ignore
  }

  try {
    const rawMeta = localStorage.getItem(STORAGE_KEY_LEGACY_META);
    if (rawMeta) {
      legacyMeta = { ...DEFAULT_MINUTA_METADATA, ...JSON.parse(rawMeta) };
    }
  } catch {
    // ignore
  }

  const initial = createSavedMinuta(legacyMeta, legacyItems);
  return { minutas: [initial], activeId: initial.id };
}

export function saveMinutaCollection(
  minutas: SavedMinuta[],
  activeId: string
): void {
  try {
    localStorage.setItem(STORAGE_KEY_COLLECTION, JSON.stringify(minutas));
    localStorage.setItem(STORAGE_KEY_ACTIVE_ID, activeId);
  } catch {
    // ignore quota errors
  }
}

export function loadStoredTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export function saveStoredTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(STORAGE_KEY_THEME, theme);
  } catch {
    // ignore
  }
}
