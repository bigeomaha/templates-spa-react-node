import React from "react";
import { ArrowsOutSimple, Minus, Square, X } from "phosphor-react";

import { WINDOW_Z } from "../../lib/window-registry/window-registry-provider";
import type {
  IWindowBounds,
  IWindowPosition,
  IWindowSize,
} from "../../lib/window-registry/window-registry.types";
import { WindowSearchRowComp } from "../window-search-row/window-search-row-comp";

interface IWindowFrameCompProps {
  window_id: string;
  title: string;
  accent_color?: string;
  is_active: boolean;
  is_open: boolean;
  is_minimized: boolean;
  is_maximized: boolean;
  z_index: number;
  position: IWindowPosition;
  size: IWindowSize;
  min_size: IWindowSize;
  can_show_search: boolean;
  is_search_visible: boolean;
  search_query: string;
  search_placeholder: string;
  desktop_bounds: IWindowBounds;
  on_focus: (window_id: string) => void;
  on_close: (window_id: string) => void;
  on_minimize: (window_id: string) => void;
  on_maximize_toggle: (window_id: string, bounds: IWindowBounds) => void;
  on_move: (window_id: string, next_position: IWindowPosition) => void;
  on_resize: (
    window_id: string,
    next_size: IWindowSize,
    next_position?: IWindowPosition,
  ) => void;
  on_search_change: (window_id: string, next_query: string) => void;
  children: React.ReactNode;
}

type ResizeHandle = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

const clampValue = (value: number, min: number, max: number): number => {
  if (value < min) {
    return min;
  }

  if (value > max) {
    return max;
  }

  return value;
};

export function WindowFrameComp({
  window_id,
  title,
  accent_color,
  is_active,
  is_open,
  is_minimized,
  is_maximized,
  z_index,
  position,
  size,
  min_size,
  can_show_search,
  is_search_visible,
  search_query,
  search_placeholder,
  desktop_bounds,
  on_focus,
  on_close,
  on_minimize,
  on_maximize_toggle,
  on_move,
  on_resize,
  on_search_change,
  children,
}: IWindowFrameCompProps): JSX.Element | null {
  const frame_ref = React.useRef<HTMLDivElement | null>(null);
  const [is_closing, setIsClosing] = React.useState<boolean>(false);

  const setBodyActionCursor = (cursor_class_name: string): void => {
    document.body.classList.remove(
      "window-action-cursor-drag",
      "window-action-cursor-resize",
    );
    document.body.classList.add(cursor_class_name);
  };

  const clearBodyActionCursor = (): void => {
    document.body.classList.remove(
      "window-action-cursor-drag",
      "window-action-cursor-resize",
    );
  };

  React.useEffect((): void => {
    if (is_open) {
      setIsClosing(false);
    }
  }, [is_open]);

  React.useEffect((): (() => void) => {
    return (): void => {
      clearBodyActionCursor();
    };
  }, []);

  const onHeaderPointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ): void => {
    if (is_maximized || event.button !== 0) {
      return;
    }

    const start_x = event.clientX;
    const start_y = event.clientY;
    const start_position = {
      x: position.x,
      y: position.y,
    };

    setBodyActionCursor("window-action-cursor-drag");

    const max_x = desktop_bounds.width - WINDOW_Z.desktop_margin - size.width;
    const max_y = desktop_bounds.height - WINDOW_Z.desktop_margin - size.height;

    const onPointerMove = (pointer_event: PointerEvent): void => {
      const delta_x = pointer_event.clientX - start_x;
      const delta_y = pointer_event.clientY - start_y;

      on_move(window_id, {
        x: clampValue(
          start_position.x + delta_x,
          WINDOW_Z.desktop_margin,
          Math.max(WINDOW_Z.desktop_margin, max_x),
        ),
        y: clampValue(
          start_position.y + delta_y,
          WINDOW_Z.desktop_margin,
          Math.max(WINDOW_Z.desktop_margin, max_y),
        ),
      });
    };

    const onPointerUp = (): void => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
      clearBodyActionCursor();
    };

    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
  };

  const onResizePointerDown = (
    handle: ResizeHandle,
    event: React.PointerEvent<HTMLDivElement>,
  ): void => {
    if (is_maximized || event.button !== 0) {
      return;
    }

    event.stopPropagation();

    const start_x = event.clientX;
    const start_y = event.clientY;
    const start_position = {
      x: position.x,
      y: position.y,
    };
    const start_size = {
      width: size.width,
      height: size.height,
    };

    setBodyActionCursor("window-action-cursor-resize");

    const onPointerMove = (pointer_event: PointerEvent): void => {
      const delta_x = pointer_event.clientX - start_x;
      const delta_y = pointer_event.clientY - start_y;

      let next_x = start_position.x;
      let next_y = start_position.y;
      let next_width = start_size.width;
      let next_height = start_size.height;

      if (handle.includes("e")) {
        next_width = start_size.width + delta_x;
      }

      if (handle.includes("s")) {
        next_height = start_size.height + delta_y;
      }

      if (handle.includes("w")) {
        next_width = start_size.width - delta_x;
        next_x = start_position.x + delta_x;
      }

      if (handle.includes("n")) {
        next_height = start_size.height - delta_y;
        next_y = start_position.y + delta_y;
      }

      const max_width = desktop_bounds.width - WINDOW_Z.desktop_margin - next_x;
      const max_height =
        desktop_bounds.height - WINDOW_Z.desktop_margin - next_y;

      next_width = clampValue(next_width, min_size.width, max_width);
      next_height = clampValue(next_height, min_size.height, max_height);

      if (handle.includes("w")) {
        next_x = clampValue(
          next_x,
          WINDOW_Z.desktop_margin,
          desktop_bounds.width - WINDOW_Z.desktop_margin - min_size.width,
        );

        // Keep right edge fixed when hitting min width.
        next_width = clampValue(
          start_position.x + start_size.width - next_x,
          min_size.width,
          desktop_bounds.width - WINDOW_Z.desktop_margin - next_x,
        );
      }

      if (handle.includes("n")) {
        next_y = clampValue(
          next_y,
          WINDOW_Z.desktop_margin,
          desktop_bounds.height - WINDOW_Z.desktop_margin - min_size.height,
        );

        // Keep bottom edge fixed when hitting min height.
        next_height = clampValue(
          start_position.y + start_size.height - next_y,
          min_size.height,
          desktop_bounds.height - WINDOW_Z.desktop_margin - next_y,
        );
      }

      on_resize(
        window_id,
        {
          width: next_width,
          height: next_height,
        },
        {
          x: next_x,
          y: next_y,
        },
      );
    };

    const onPointerUp = (): void => {
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
      clearBodyActionCursor();
    };

    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
  };

  if (!is_open || is_minimized) {
    return null;
  }

  const onCloseClick = (): void => {
    if (is_closing) {
      return;
    }

    setIsClosing(true);

    window.setTimeout((): void => {
      on_close(window_id);
    }, 160);
  };

  const frame_style: React.CSSProperties & {
    "--window-accent-color": string;
    "--window-accent-secondary": string;
  } = {
    left: `${position.x}px`,
    top: `${position.y}px`,
    width: `${size.width}px`,
    height: `${size.height}px`,
    zIndex: z_index,
    "--window-accent-color": accent_color ?? "rgba(120, 180, 255, 0.95)",
    "--window-accent-secondary": "rgba(46, 226, 207, 0.92)",
  };

  const title_parts = title.split("/").map((part) => part.trim());
  const has_split_title = title_parts.length >= 2;

  return (
    <article
      ref={frame_ref}
      className={`window-frame${is_active ? " is-active" : ""}${is_closing ? " is-closing" : ""}`}
      style={frame_style}
      onMouseDown={(): void => on_focus(window_id)}
      data-window-id={window_id}
      aria-label={title}
    >
      <span className="win-accent-top" aria-hidden="true" />
      <span className="win-accent-left" aria-hidden="true" />
      <span className="win-accent-right" aria-hidden="true" />
      <span className="win-border" aria-hidden="true" />

      <header
        className="window-header"
        aria-label="Drag to move window"
        onDoubleClick={(): void =>
          on_maximize_toggle(window_id, desktop_bounds)
        }
        onPointerDown={onHeaderPointerDown}
      >
        <div className="window-title-wrap">
          <span
            className="window-title"
            role="heading"
            aria-level={2}
            aria-label={title}
          >
            {has_split_title ? (
              <>
                <span className="window-title-primary">{title_parts[0]}</span>
                <span className="window-title-divider" aria-hidden="true">
                  /
                </span>
                <span className="window-title-secondary">
                  {title_parts.slice(1).join(" / ")}
                </span>
              </>
            ) : (
              title
            )}
          </span>
        </div>
        <div className="window-controls">
          <button
            type="button"
            className="wcb wcb-min"
            aria-label="Minimize window"
            onClick={(): void => on_minimize(window_id)}
          >
            <Minus size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="wcb wcb-max"
            aria-label={is_maximized ? "Restore window" : "Maximize window"}
            onClick={(): void => on_maximize_toggle(window_id, desktop_bounds)}
          >
            {is_maximized ? (
              <Square size={11} aria-hidden="true" />
            ) : (
              <ArrowsOutSimple size={13} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="wcb wcb-close"
            aria-label="Close window"
            onClick={onCloseClick}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      </header>

      <WindowSearchRowComp
        is_visible={can_show_search && is_search_visible}
        value={search_query}
        placeholder={search_placeholder}
        on_change={(next_query): void =>
          on_search_change(window_id, next_query)
        }
      />

      <div className="window-content">{children}</div>

      {["n", "s", "e", "w", "ne", "nw", "se", "sw"].map((handle) => {
        return (
          <div
            key={handle}
            className={`window-resize-handle window-resize-${handle}`}
            role="presentation"
            onPointerDown={(event): void =>
              onResizePointerDown(handle as ResizeHandle, event)
            }
          />
        );
      })}
    </article>
  );
}
