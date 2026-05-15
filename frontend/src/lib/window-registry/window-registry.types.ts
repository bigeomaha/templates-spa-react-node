import type { ReactNode } from "react";

export interface IWindowPosition {
  x: number;
  y: number;
}

export interface IWindowSize {
  width: number;
  height: number;
}

export interface IWindowBounds {
  width: number;
  height: number;
}

export interface IWindowDefinition {
  window_id: string;
  app_key: string;
  title: string;
  window_title_html: string;
  window_logo_src?: string;
  accent_color?: string;
  can_show_search: boolean;
  is_search_visible_by_default: boolean;
  search_placeholder: string;
  default_position: IWindowPosition;
  default_size: IWindowSize;
  min_size: IWindowSize;
  render_content: () => ReactNode;
}

export interface IWindowRuntimeState {
  window_id: string;
  app_key: string;
  title: string;
  is_open: boolean;
  is_minimized: boolean;
  is_maximized: boolean;
  can_show_search: boolean;
  is_search_visible: boolean;
  search_placeholder: string;
  search_query: string;
  position: IWindowPosition;
  size: IWindowSize;
  restore_position: IWindowPosition | null;
  restore_size: IWindowSize | null;
  inactive_z_index: number;
  min_size: IWindowSize;
}

export interface IWindowPersistedState {
  active_window_id: string | null;
  windows: Record<string, IWindowRuntimeState>;
}

export interface IWindowRegistryState {
  is_hydrated: boolean;
  recovery_message: string | null;
  active_window_id: string | null;
  windows: Record<string, IWindowRuntimeState>;
  window_definitions: Record<string, IWindowDefinition>;
  app_to_window: Record<string, string>;
}

export interface IWindowRegistryActions {
  openWindowByAppKey: (app_key: string) => void;
  openWindow: (window_id: string) => void;
  closeWindow: (window_id: string) => void;
  minimizeWindow: (window_id: string) => void;
  restoreWindow: (window_id: string) => void;
  focusWindow: (window_id: string) => void;
  toggleMaximizeWindow: (window_id: string, bounds: IWindowBounds) => void;
  moveWindow: (window_id: string, next_position: IWindowPosition) => void;
  resizeWindow: (
    window_id: string,
    next_size: IWindowSize,
    next_position?: IWindowPosition,
  ) => void;
  setWindowSearchQuery: (window_id: string, next_query: string) => void;
  setWindowSearchVisibility: (window_id: string, is_visible: boolean) => void;
  cycleActiveWindow: () => void;
}

export interface IWindowRegistryContext {
  state: IWindowRegistryState;
  actions: IWindowRegistryActions;
}
