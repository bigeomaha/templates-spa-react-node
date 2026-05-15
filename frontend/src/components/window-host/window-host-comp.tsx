import React from "react";

import {
  useWindowRegistry,
  WINDOW_Z,
} from "../../lib/window-registry/window-registry-provider";
import type { IWindowBounds } from "../../lib/window-registry/window-registry.types";
import { WindowFrameComp } from "../window-frame/window-frame-comp";

interface IWindowHostCompProps {
  desktop_ref: React.RefObject<HTMLDivElement | null>;
  is_lockout: boolean;
}

const getBoundsFromDesktop = (
  desktop_ref: React.RefObject<HTMLDivElement | null>,
): IWindowBounds => {
  const node = desktop_ref.current;

  if (!node) {
    return {
      width: 1200,
      height: 800,
    };
  }

  return {
    width: Math.max(320, node.clientWidth),
    height: Math.max(320, node.clientHeight),
  };
};

export function WindowHostComp({
  desktop_ref,
  is_lockout,
}: IWindowHostCompProps): JSX.Element | null {
  const { state, actions } = useWindowRegistry();
  const [desktop_bounds, setDesktopBounds] = React.useState<IWindowBounds>(() =>
    getBoundsFromDesktop(desktop_ref),
  );

  React.useEffect((): (() => void) | void => {
    const desktop_node = desktop_ref.current;

    if (!desktop_node || typeof ResizeObserver === "undefined") {
      setDesktopBounds(getBoundsFromDesktop(desktop_ref));
      return;
    }

    const observer = new ResizeObserver((): void => {
      setDesktopBounds(getBoundsFromDesktop(desktop_ref));
    });

    observer.observe(desktop_node);

    return (): void => {
      observer.disconnect();
    };
  }, [desktop_ref]);

  const open_windows = Object.values(state.windows).filter((window_state) => {
    return window_state.is_open;
  });

  if (is_lockout) {
    return null;
  }

  return (
    <section className="window-host" role="region" aria-label="Window layer">
      {!state.is_hydrated ? (
        <p className="window-host-message" aria-live="polite">
          Restoring windows...
        </p>
      ) : null}

      {state.recovery_message ? (
        <p className="window-host-message" aria-live="polite">
          {state.recovery_message}
        </p>
      ) : null}

      {open_windows.map((window_state) => {
        const definition = state.window_definitions[window_state.window_id];

        if (!definition) {
          return null;
        }

        const is_active = state.active_window_id === window_state.window_id;

        return (
          <WindowFrameComp
            key={window_state.window_id}
            window_id={window_state.window_id}
            title={window_state.title}
            accent_color={definition.accent_color}
            is_active={is_active}
            is_open={window_state.is_open}
            is_minimized={window_state.is_minimized}
            is_maximized={window_state.is_maximized}
            z_index={
              is_active ? WINDOW_Z.active : window_state.inactive_z_index
            }
            position={window_state.position}
            size={window_state.size}
            min_size={window_state.min_size}
            can_show_search={window_state.can_show_search}
            is_search_visible={window_state.is_search_visible}
            search_query={window_state.search_query}
            search_placeholder={window_state.search_placeholder}
            desktop_bounds={desktop_bounds}
            on_focus={actions.focusWindow}
            on_close={actions.closeWindow}
            on_minimize={actions.minimizeWindow}
            on_maximize_toggle={actions.toggleMaximizeWindow}
            on_move={actions.moveWindow}
            on_resize={actions.resizeWindow}
            on_search_change={actions.setWindowSearchQuery}
          >
            {definition.render_content()}
          </WindowFrameComp>
        );
      })}
    </section>
  );
}
