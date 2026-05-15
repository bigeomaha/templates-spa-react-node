"use client";

import React from "react";
import type { ReactNode } from "react";

import {
  loadWindowRegistryState,
  saveWindowRegistryState,
} from "./window-registry.storage";
import type {
  IWindowBounds,
  IWindowDefinition,
  IWindowPosition,
  IWindowRegistryContext,
  IWindowRegistryState,
  IWindowRuntimeState,
  IWindowSize,
} from "./window-registry.types";

interface IWindowRegistryProviderProps {
  children: ReactNode;
  window_definitions: IWindowDefinition[];
}

const MIN_INACTIVE_Z = 100;
const MAX_INACTIVE_Z = 398;
const ACTIVE_Z = 399;
const DESKTOP_MARGIN = 5;

const WindowRegistryContext =
  React.createContext<IWindowRegistryContext | null>(null);

const clampValue = (value: number, min: number, max: number): number => {
  if (value < min) {
    return min;
  }

  if (value > max) {
    return max;
  }

  return value;
};

const makeDefaultWindowState = (
  definition: IWindowDefinition,
  inactive_z_index: number,
): IWindowRuntimeState => {
  return {
    window_id: definition.window_id,
    app_key: definition.app_key,
    title: definition.title,
    is_open: false,
    is_minimized: false,
    is_maximized: false,
    can_show_search: definition.can_show_search,
    is_search_visible: definition.is_search_visible_by_default,
    search_placeholder: definition.search_placeholder,
    search_query: "",
    position: {
      x: definition.default_position.x,
      y: definition.default_position.y,
    },
    size: {
      width: definition.default_size.width,
      height: definition.default_size.height,
    },
    restore_position: null,
    restore_size: null,
    inactive_z_index,
    min_size: {
      width: definition.min_size.width,
      height: definition.min_size.height,
    },
  };
};

const getLowestAvailableInactiveZ = (
  windows: Record<string, IWindowRuntimeState>,
): number => {
  const used = new Set<number>();

  Object.values(windows).forEach((window_state) => {
    if (window_state.is_open && !window_state.is_minimized) {
      used.add(window_state.inactive_z_index);
    }
  });

  for (let value = MIN_INACTIVE_Z; value <= MAX_INACTIVE_Z; value += 1) {
    if (!used.has(value)) {
      return value;
    }
  }

  return MIN_INACTIVE_Z;
};

const getHighestUsedInactiveZ = (
  windows: Record<string, IWindowRuntimeState>,
): number => {
  let max_value = MIN_INACTIVE_Z;

  Object.values(windows).forEach((window_state) => {
    if (window_state.is_open && !window_state.is_minimized) {
      max_value = Math.max(max_value, window_state.inactive_z_index);
    }
  });

  return clampValue(max_value, MIN_INACTIVE_Z, MAX_INACTIVE_Z);
};

const reconcileInactiveZIndexes = (
  windows: Record<string, IWindowRuntimeState>,
): Record<string, IWindowRuntimeState> => {
  const open_inactive = Object.values(windows)
    .filter(
      (window_state) => window_state.is_open && !window_state.is_minimized,
    )
    .sort((first, second) => first.inactive_z_index - second.inactive_z_index);

  let next_z = MIN_INACTIVE_Z;
  const next_windows: Record<string, IWindowRuntimeState> = { ...windows };

  open_inactive.forEach((window_state) => {
    next_windows[window_state.window_id] = {
      ...window_state,
      inactive_z_index: next_z,
    };
    next_z += 1;
  });

  return next_windows;
};

const getNextActiveWindowId = (
  windows: Record<string, IWindowRuntimeState>,
): string | null => {
  const next_active = Object.values(windows)
    .filter(
      (window_state) => window_state.is_open && !window_state.is_minimized,
    )
    .sort(
      (first, second) => second.inactive_z_index - first.inactive_z_index,
    )[0];

  return next_active ? next_active.window_id : null;
};

const mergePersistedState = (
  definitions: Record<string, IWindowDefinition>,
  persisted_windows: Record<string, IWindowRuntimeState>,
): Record<string, IWindowRuntimeState> => {
  const next_windows: Record<string, IWindowRuntimeState> = {};

  Object.values(definitions).forEach((definition, index) => {
    const fallback = makeDefaultWindowState(definition, MIN_INACTIVE_Z + index);
    const persisted = persisted_windows[definition.window_id];

    next_windows[definition.window_id] = persisted
      ? {
          ...fallback,
          ...persisted,
          min_size: {
            width: definition.min_size.width,
            height: definition.min_size.height,
          },
          title: definition.title,
          app_key: definition.app_key,
          can_show_search: definition.can_show_search,
          search_placeholder: definition.search_placeholder,
        }
      : fallback;
  });

  return reconcileInactiveZIndexes(next_windows);
};

export function WindowRegistryProvider({
  children,
  window_definitions,
}: IWindowRegistryProviderProps): JSX.Element {
  const definition_map = React.useMemo((): Record<
    string,
    IWindowDefinition
  > => {
    return window_definitions.reduce<Record<string, IWindowDefinition>>(
      (accumulator, definition) => {
        accumulator[definition.window_id] = definition;
        return accumulator;
      },
      {},
    );
  }, [window_definitions]);

  const app_to_window = React.useMemo((): Record<string, string> => {
    return window_definitions.reduce<Record<string, string>>(
      (accumulator, definition) => {
        accumulator[definition.app_key] = definition.window_id;
        return accumulator;
      },
      {},
    );
  }, [window_definitions]);

  const [state, setState] = React.useState<IWindowRegistryState>(() => {
    const default_windows = mergePersistedState(definition_map, {});

    return {
      is_hydrated: false,
      recovery_message: null,
      active_window_id: null,
      windows: default_windows,
      window_definitions: definition_map,
      app_to_window,
    };
  });

  React.useEffect((): void => {
    const loaded = loadWindowRegistryState(definition_map);
    const merged_windows = mergePersistedState(
      definition_map,
      loaded.persisted_state?.windows ?? {},
    );

    const resolved_active_window_id =
      loaded.persisted_state?.active_window_id &&
      merged_windows[loaded.persisted_state.active_window_id]?.is_open &&
      !merged_windows[loaded.persisted_state.active_window_id]?.is_minimized
        ? loaded.persisted_state.active_window_id
        : getNextActiveWindowId(merged_windows);

    setState({
      is_hydrated: true,
      recovery_message: loaded.recovery_message,
      active_window_id: resolved_active_window_id,
      windows: merged_windows,
      window_definitions: definition_map,
      app_to_window,
    });
  }, [app_to_window, definition_map]);

  React.useEffect((): void => {
    if (!state.is_hydrated) {
      return;
    }

    saveWindowRegistryState({
      active_window_id: state.active_window_id,
      windows: state.windows,
    });
  }, [state.active_window_id, state.is_hydrated, state.windows]);

  const openWindow = React.useCallback((window_id: string): void => {
    setState((previous_state) => {
      const existing = previous_state.windows[window_id];

      if (!existing) {
        return {
          ...previous_state,
          recovery_message: `Window '${window_id}' was not found and no action was taken.`,
        };
      }

      if (existing.is_open && !existing.is_minimized) {
        return previous_state;
      }

      const lowest_available = getLowestAvailableInactiveZ(
        previous_state.windows,
      );
      const next_windows: Record<string, IWindowRuntimeState> = {
        ...previous_state.windows,
        [window_id]: {
          ...existing,
          is_open: true,
          is_minimized: false,
          inactive_z_index: lowest_available,
        },
      };

      return {
        ...previous_state,
        windows: reconcileInactiveZIndexes(next_windows),
      };
    });
  }, []);

  const focusWindow = React.useCallback((window_id: string): void => {
    setState((previous_state) => {
      const target = previous_state.windows[window_id];

      if (!target || !target.is_open || target.is_minimized) {
        return {
          ...previous_state,
          recovery_message:
            "Focus request was invalid and registry references were reconciled.",
          active_window_id: getNextActiveWindowId(previous_state.windows),
        };
      }

      if (previous_state.active_window_id === window_id) {
        return previous_state;
      }

      const next_windows = { ...previous_state.windows };

      if (previous_state.active_window_id) {
        const previous_active = next_windows[previous_state.active_window_id];

        if (
          previous_active &&
          previous_active.is_open &&
          !previous_active.is_minimized
        ) {
          next_windows[previous_active.window_id] = {
            ...previous_active,
            inactive_z_index: clampValue(
              getHighestUsedInactiveZ(next_windows) + 1,
              MIN_INACTIVE_Z,
              MAX_INACTIVE_Z,
            ),
          };
        }
      }

      return {
        ...previous_state,
        active_window_id: window_id,
        windows: reconcileInactiveZIndexes(next_windows),
      };
    });
  }, []);

  const closeWindow = React.useCallback((window_id: string): void => {
    setState((previous_state) => {
      const existing = previous_state.windows[window_id];

      if (!existing) {
        return {
          ...previous_state,
          recovery_message:
            "Close request targeted an unknown window and registry was reconciled.",
          active_window_id: getNextActiveWindowId(previous_state.windows),
        };
      }

      const next_windows = {
        ...previous_state.windows,
        [window_id]: {
          ...existing,
          is_open: false,
          is_minimized: false,
          is_maximized: false,
          restore_position: null,
          restore_size: null,
          search_query: "",
          position: {
            x:
              previous_state.window_definitions[window_id]?.default_position
                .x ?? existing.position.x,
            y:
              previous_state.window_definitions[window_id]?.default_position
                .y ?? existing.position.y,
          },
          size: {
            width:
              previous_state.window_definitions[window_id]?.default_size
                .width ?? existing.size.width,
            height:
              previous_state.window_definitions[window_id]?.default_size
                .height ?? existing.size.height,
          },
        },
      };

      const reconciled_windows = reconcileInactiveZIndexes(next_windows);

      return {
        ...previous_state,
        windows: reconciled_windows,
        active_window_id:
          previous_state.active_window_id === window_id
            ? getNextActiveWindowId(reconciled_windows)
            : previous_state.active_window_id,
      };
    });
  }, []);

  const minimizeWindow = React.useCallback((window_id: string): void => {
    setState((previous_state) => {
      const existing = previous_state.windows[window_id];

      if (!existing || !existing.is_open) {
        return previous_state;
      }

      const next_windows = {
        ...previous_state.windows,
        [window_id]: {
          ...existing,
          is_minimized: true,
        },
      };

      const reconciled_windows = reconcileInactiveZIndexes(next_windows);

      return {
        ...previous_state,
        windows: reconciled_windows,
        active_window_id:
          previous_state.active_window_id === window_id
            ? getNextActiveWindowId(reconciled_windows)
            : previous_state.active_window_id,
      };
    });
  }, []);

  const restoreWindow = React.useCallback(
    (window_id: string): void => {
      setState((previous_state) => {
        const existing = previous_state.windows[window_id];

        if (!existing || !existing.is_open) {
          return previous_state;
        }

        const next_windows = {
          ...previous_state.windows,
          [window_id]: {
            ...existing,
            is_minimized: false,
            inactive_z_index: getLowestAvailableInactiveZ(
              previous_state.windows,
            ),
          },
        };

        return {
          ...previous_state,
          windows: reconcileInactiveZIndexes(next_windows),
        };
      });

      focusWindow(window_id);
    },
    [focusWindow],
  );

  const openWindowByAppKey = React.useCallback(
    (app_key: string): void => {
      const window_id = app_to_window[app_key];

      if (!window_id) {
        setState((previous_state) => ({
          ...previous_state,
          recovery_message: `App '${app_key}' has no registered window.`,
        }));
        return;
      }

      setState((previous_state) => {
        const existing = previous_state.windows[window_id];

        if (!existing) {
          return {
            ...previous_state,
            recovery_message: `Window '${window_id}' was not found and no action was taken.`,
          };
        }

        const was_closed = !existing.is_open;
        const next_windows: Record<string, IWindowRuntimeState> = {
          ...previous_state.windows,
          [window_id]: {
            ...existing,
            is_open: true,
            is_minimized: false,
            inactive_z_index: was_closed
              ? getLowestAvailableInactiveZ(previous_state.windows)
              : existing.inactive_z_index,
          },
        };

        if (previous_state.active_window_id) {
          const previous_active = next_windows[previous_state.active_window_id];

          if (
            previous_active &&
            previous_active.window_id !== window_id &&
            previous_active.is_open &&
            !previous_active.is_minimized
          ) {
            next_windows[previous_active.window_id] = {
              ...previous_active,
              inactive_z_index: clampValue(
                getHighestUsedInactiveZ(next_windows) + 1,
                MIN_INACTIVE_Z,
                MAX_INACTIVE_Z,
              ),
            };
          }
        }

        return {
          ...previous_state,
          active_window_id: window_id,
          windows: reconcileInactiveZIndexes(next_windows),
        };
      });
    },
    [app_to_window],
  );

  const toggleMaximizeWindow = React.useCallback(
    (window_id: string, bounds: IWindowBounds): void => {
      setState((previous_state) => {
        const existing = previous_state.windows[window_id];

        if (!existing || !existing.is_open) {
          return previous_state;
        }

        if (existing.is_maximized) {
          return {
            ...previous_state,
            windows: {
              ...previous_state.windows,
              [window_id]: {
                ...existing,
                is_maximized: false,
                position: existing.restore_position ?? existing.position,
                size: existing.restore_size ?? existing.size,
                restore_position: null,
                restore_size: null,
              },
            },
          };
        }

        return {
          ...previous_state,
          windows: {
            ...previous_state.windows,
            [window_id]: {
              ...existing,
              is_maximized: true,
              restore_position: {
                x: existing.position.x,
                y: existing.position.y,
              },
              restore_size: {
                width: existing.size.width,
                height: existing.size.height,
              },
              position: {
                x: DESKTOP_MARGIN,
                y: DESKTOP_MARGIN,
              },
              size: {
                width: Math.max(
                  existing.min_size.width,
                  bounds.width - DESKTOP_MARGIN * 2,
                ),
                height: Math.max(
                  existing.min_size.height,
                  bounds.height - DESKTOP_MARGIN * 2,
                ),
              },
            },
          },
        };
      });

      focusWindow(window_id);
    },
    [focusWindow],
  );

  const moveWindow = React.useCallback(
    (window_id: string, next_position: IWindowPosition): void => {
      setState((previous_state) => {
        const existing = previous_state.windows[window_id];

        if (!existing || !existing.is_open || existing.is_maximized) {
          return previous_state;
        }

        return {
          ...previous_state,
          windows: {
            ...previous_state.windows,
            [window_id]: {
              ...existing,
              position: {
                x: next_position.x,
                y: next_position.y,
              },
            },
          },
        };
      });
    },
    [],
  );

  const resizeWindow = React.useCallback(
    (
      window_id: string,
      next_size: IWindowSize,
      next_position?: IWindowPosition,
    ): void => {
      setState((previous_state) => {
        const existing = previous_state.windows[window_id];

        if (!existing || !existing.is_open || existing.is_maximized) {
          return previous_state;
        }

        return {
          ...previous_state,
          windows: {
            ...previous_state.windows,
            [window_id]: {
              ...existing,
              size: {
                width: next_size.width,
                height: next_size.height,
              },
              position: next_position
                ? {
                    x: next_position.x,
                    y: next_position.y,
                  }
                : existing.position,
            },
          },
        };
      });
    },
    [],
  );

  const setWindowSearchQuery = React.useCallback(
    (window_id: string, next_query: string): void => {
      setState((previous_state) => {
        const existing = previous_state.windows[window_id];

        if (!existing) {
          return previous_state;
        }

        return {
          ...previous_state,
          windows: {
            ...previous_state.windows,
            [window_id]: {
              ...existing,
              search_query: next_query,
            },
          },
        };
      });
    },
    [],
  );

  const setWindowSearchVisibility = React.useCallback(
    (window_id: string, is_visible: boolean): void => {
      setState((previous_state) => {
        const existing = previous_state.windows[window_id];

        if (!existing || !existing.can_show_search) {
          return previous_state;
        }

        return {
          ...previous_state,
          windows: {
            ...previous_state.windows,
            [window_id]: {
              ...existing,
              is_search_visible: is_visible,
            },
          },
        };
      });
    },
    [],
  );

  const cycleActiveWindow = React.useCallback((): void => {
    setState((previous_state) => {
      const open_windows = Object.values(previous_state.windows)
        .filter(
          (window_state) => window_state.is_open && !window_state.is_minimized,
        )
        .sort(
          (first, second) => first.inactive_z_index - second.inactive_z_index,
        );

      if (open_windows.length <= 1) {
        return previous_state;
      }

      const current_index = open_windows.findIndex(
        (window_state) =>
          window_state.window_id === previous_state.active_window_id,
      );

      const next_window =
        current_index < 0
          ? open_windows[0]
          : open_windows[(current_index + 1) % open_windows.length];

      const next_windows = { ...previous_state.windows };

      if (previous_state.active_window_id) {
        const active = next_windows[previous_state.active_window_id];

        if (active) {
          next_windows[active.window_id] = {
            ...active,
            inactive_z_index: clampValue(
              getHighestUsedInactiveZ(next_windows) + 1,
              MIN_INACTIVE_Z,
              MAX_INACTIVE_Z,
            ),
          };
        }
      }

      return {
        ...previous_state,
        active_window_id: next_window.window_id,
        windows: reconcileInactiveZIndexes(next_windows),
      };
    });
  }, []);

  React.useEffect((): (() => void) => {
    const onWindowKeyDown = (event: KeyboardEvent): void => {
      if (event.metaKey && event.key.toLowerCase() === "w") {
        event.preventDefault();

        if (state.active_window_id) {
          closeWindow(state.active_window_id);
        }
        return;
      }

      if (event.metaKey && event.key.toLowerCase() === "m") {
        event.preventDefault();

        if (state.active_window_id) {
          minimizeWindow(state.active_window_id);
        }
        return;
      }

      if (event.ctrlKey && event.key === "Tab") {
        event.preventDefault();
        cycleActiveWindow();
        return;
      }

      if (event.key === "Escape") {
        if (state.active_window_id) {
          event.preventDefault();
          closeWindow(state.active_window_id);
        }
      }
    };

    window.addEventListener("keydown", onWindowKeyDown);

    return (): void => {
      window.removeEventListener("keydown", onWindowKeyDown);
    };
  }, [closeWindow, cycleActiveWindow, minimizeWindow, state.active_window_id]);

  const context_value = React.useMemo((): IWindowRegistryContext => {
    return {
      state,
      actions: {
        openWindowByAppKey,
        openWindow,
        closeWindow,
        minimizeWindow,
        restoreWindow,
        focusWindow,
        toggleMaximizeWindow,
        moveWindow,
        resizeWindow,
        setWindowSearchQuery,
        setWindowSearchVisibility,
        cycleActiveWindow,
      },
    };
  }, [
    closeWindow,
    cycleActiveWindow,
    focusWindow,
    minimizeWindow,
    moveWindow,
    openWindow,
    openWindowByAppKey,
    resizeWindow,
    restoreWindow,
    setWindowSearchQuery,
    setWindowSearchVisibility,
    state,
    toggleMaximizeWindow,
  ]);

  return (
    <WindowRegistryContext.Provider value={context_value}>
      {children}
    </WindowRegistryContext.Provider>
  );
}

export const useWindowRegistry = (): IWindowRegistryContext => {
  const context = React.useContext(WindowRegistryContext);

  if (!context) {
    throw new Error(
      "useWindowRegistry must be used within WindowRegistryProvider",
    );
  }

  return context;
};

export const WINDOW_Z = {
  inactive_min: MIN_INACTIVE_Z,
  inactive_max: MAX_INACTIVE_Z,
  active: ACTIVE_Z,
  desktop_margin: DESKTOP_MARGIN,
} as const;
