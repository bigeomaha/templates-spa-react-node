import type {
  IWindowDefinition,
  IWindowPersistedState,
  IWindowRuntimeState,
} from "./window-registry.types";

const STORAGE_KEY = "window_system_registry_v1";
const MIN_INACTIVE_Z = 100;

const isNumber = (value: unknown): value is number => {
  return typeof value === "number" && Number.isFinite(value);
};

const isString = (value: unknown): value is string => {
  return typeof value === "string";
};

const toSafeWindowState = (
  value: unknown,
  definitions: Record<string, IWindowDefinition>,
): IWindowRuntimeState | null => {
  if (!value || typeof value !== "object") {
    return null;
  }

  const candidate = value as Partial<IWindowRuntimeState>;
  const definition =
    isString(candidate.window_id) && definitions[candidate.window_id]
      ? definitions[candidate.window_id]
      : null;

  if (!definition) {
    return null;
  }

  const position_x = candidate.position?.x;
  const position_y = candidate.position?.y;
  const size_width = candidate.size?.width;
  const size_height = candidate.size?.height;

  if (
    !isNumber(position_x) ||
    !isNumber(position_y) ||
    !isNumber(size_width) ||
    !isNumber(size_height)
  ) {
    return null;
  }

  const restore_position =
    candidate.restore_position &&
    isNumber(candidate.restore_position.x) &&
    isNumber(candidate.restore_position.y)
      ? {
          x: candidate.restore_position.x,
          y: candidate.restore_position.y,
        }
      : null;

  const restore_size =
    candidate.restore_size &&
    isNumber(candidate.restore_size.width) &&
    isNumber(candidate.restore_size.height)
      ? {
          width: candidate.restore_size.width,
          height: candidate.restore_size.height,
        }
      : null;

  return {
    window_id: definition.window_id,
    app_key: definition.app_key,
    title: isString(candidate.title) ? candidate.title : definition.title,
    is_open: Boolean(candidate.is_open),
    is_minimized: Boolean(candidate.is_minimized),
    is_maximized: Boolean(candidate.is_maximized),
    can_show_search: definition.can_show_search,
    is_search_visible:
      typeof candidate.is_search_visible === "boolean"
        ? candidate.is_search_visible
        : definition.is_search_visible_by_default,
    search_placeholder: isString(candidate.search_placeholder)
      ? candidate.search_placeholder
      : definition.search_placeholder,
    search_query: isString(candidate.search_query)
      ? candidate.search_query
      : "",
    position: {
      x: position_x,
      y: position_y,
    },
    size: {
      width: size_width,
      height: size_height,
    },
    restore_position,
    restore_size,
    inactive_z_index:
      isNumber(candidate.inactive_z_index) &&
      candidate.inactive_z_index >= MIN_INACTIVE_Z
        ? Math.floor(candidate.inactive_z_index)
        : MIN_INACTIVE_Z,
    min_size: {
      width: definition.min_size.width,
      height: definition.min_size.height,
    },
  };
};

export const loadWindowRegistryState = (
  definitions: Record<string, IWindowDefinition>,
): {
  persisted_state: IWindowPersistedState | null;
  recovery_message: string | null;
} => {
  if (typeof window === "undefined") {
    return {
      persisted_state: null,
      recovery_message: null,
    };
  }

  const raw_value = window.localStorage.getItem(STORAGE_KEY);

  if (!raw_value) {
    return {
      persisted_state: null,
      recovery_message: null,
    };
  }

  try {
    const parsed = JSON.parse(raw_value) as Partial<IWindowPersistedState>;

    if (!parsed || typeof parsed !== "object" || !parsed.windows) {
      throw new Error("Invalid storage shape");
    }

    const next_windows: Record<string, IWindowRuntimeState> = {};

    Object.entries(parsed.windows).forEach(([window_id, value]) => {
      const safe_state = toSafeWindowState(value, definitions);

      if (safe_state) {
        next_windows[window_id] = safe_state;
      }
    });

    const has_valid_active =
      parsed.active_window_id &&
      typeof parsed.active_window_id === "string" &&
      next_windows[parsed.active_window_id] &&
      next_windows[parsed.active_window_id].is_open &&
      !next_windows[parsed.active_window_id].is_minimized;

    return {
      persisted_state: {
        active_window_id: has_valid_active
          ? (parsed.active_window_id ?? null)
          : null,
        windows: next_windows,
      },
      recovery_message:
        Object.keys(next_windows).length === Object.keys(parsed.windows).length
          ? null
          : "One or more invalid window snapshots were rebuilt.",
    };
  } catch {
    return {
      persisted_state: null,
      recovery_message:
        "Window state was invalid and has been rebuilt with defaults.",
    };
  }
};

export const saveWindowRegistryState = (
  persisted_state: IWindowPersistedState,
): void => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted_state));
};
