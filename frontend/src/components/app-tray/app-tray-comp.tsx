import React from "react";
import {
  Activity,
  ClockCounterClockwise,
  Folders,
  FileDoc,
  EnvelopeSimple,
  Image,
  Sparkle,
  UserCircle,
  type Icon,
} from "phosphor-react";

import { useWindowRegistry } from "../../lib/window-registry/window-registry-provider";

interface ITrayItem {
  key: string;
  label: string;
  icon: Icon;
}

const tray_items: ITrayItem[] = [
  { key: "projects", label: "Projects", icon: Folders },
  { key: "ask-eric", label: "Ask ERIC", icon: Sparkle },
  {
    key: "skills-monitor",
    label: "Skills Monitor",
    icon: Activity,
  },
  {
    key: "career-timeline",
    label: "Career Timeline",
    icon: ClockCounterClockwise,
  },
  {
    key: "contact-me",
    label: "Contact Me",
    icon: EnvelopeSimple,
  },
  {
    key: "screenshots",
    label: "Screenshots",
    icon: Image,
  },
  {
    key: "resumes-docs",
    label: "Resumes and Docs",
    icon: FileDoc,
  },
  {
    key: "about-eric",
    label: "About Eric",
    icon: UserCircle,
  },
];

const slot_offsets: number[] = [-3, -2, -1, 0, 1, 2, 3];

const wrapIndex = (index: number, total: number): number => {
  return ((index % total) + total) % total;
};

export function AppTrayComp(): JSX.Element {
  const { state, actions } = useWindowRegistry();
  const [center_index, setCenterIndex] = React.useState<number>(0);

  const visible_items = React.useMemo((): Array<
    ITrayItem & { offset: number }
  > => {
    return slot_offsets.map((offset): ITrayItem & { offset: number } => {
      const item_index = wrapIndex(center_index + offset, tray_items.length);

      return {
        ...tray_items[item_index],
        offset,
      };
    });
  }, [center_index]);

  const center_item = tray_items[center_index];

  const onShiftCenter = (direction: -1 | 1): void => {
    setCenterIndex((previous_index): number => {
      return wrapIndex(previous_index + direction, tray_items.length);
    });
  };

  const onIconClick = (offset: number): void => {
    if (offset === 0) {
      actions.openWindowByAppKey(center_item.key);
      return;
    }

    setCenterIndex((previous_index): number => {
      return wrapIndex(previous_index + offset, tray_items.length);
    });
  };

  const onDockKeyDown = (event: React.KeyboardEvent<HTMLElement>): void => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      onShiftCenter(-1);
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      onShiftCenter(1);
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      actions.openWindowByAppKey(center_item.key);
    }
  };

  return (
    <nav className="dock-wrap" aria-label="App tray" onKeyDown={onDockKeyDown}>
      <div className="dock-controls">
        <button
          type="button"
          className="scroll-btn"
          aria-label="Scroll dock left"
          onClick={(): void => onShiftCenter(-1)}
        >
          <span className="scroll-btn-glyph">&#x2039;</span>
        </button>
        <div className="dock-icons">
          {visible_items.map(({ key, label, icon: TrayIcon, offset }) => {
            const mapped_window_id = state.app_to_window[key];
            const is_open = mapped_window_id
              ? state.windows[mapped_window_id]?.is_open
              : false;
            const distance = Math.abs(offset);

            return (
              <button
                key={`${key}-${offset}`}
                type="button"
                className={`d-icon d-icon-dist-${distance} d-app-${key}`}
                data-center={offset === 0 ? "true" : "false"}
                aria-label={label}
                tabIndex={0}
                onClick={(): void => onIconClick(offset)}
              >
                <TrayIcon
                  className="d-icon-glyph"
                  aria-hidden="true"
                  size="1em"
                  weight="duotone"
                />
                <span className="d-icon-tooltip" aria-hidden="true">
                  {label}
                </span>
                {offset === 0 && is_open ? (
                  <span className="icon-dot" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          className="scroll-btn"
          aria-label="Scroll dock right"
          onClick={(): void => onShiftCenter(1)}
        >
          <span className="scroll-btn-glyph">&#x203a;</span>
        </button>
      </div>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {center_item.label}
      </div>
    </nav>
  );
}
