import React from "react";
import { FunnelSimple, MagnifyingGlass } from "phosphor-react";

interface IWindowSearchRowCompProps {
  is_visible: boolean;
  value: string;
  placeholder: string;
  shortcut_hint?: string;
  on_change: (next_value: string) => void;
  on_submit?: () => void;
  on_filter_click?: () => void;
}

export function WindowSearchRowComp({
  is_visible,
  value,
  placeholder,
  shortcut_hint = "Cmd+F",
  on_change,
  on_submit,
  on_filter_click,
}: IWindowSearchRowCompProps): JSX.Element | null {
  if (!is_visible) {
    return null;
  }

  const onInputKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ): void => {
    if (event.key === "Enter" && on_submit) {
      event.preventDefault();
      on_submit();
    }
  };

  return (
    <div className="window-search-row">
      <label className="window-search-input-wrap" htmlFor="window-search-input">
        <MagnifyingGlass size={14} aria-hidden="true" />
        <input
          id="window-search-input"
          aria-label="Search this window"
          className="window-search-input"
          value={value}
          placeholder={placeholder}
          onChange={(event): void => on_change(event.target.value)}
          onKeyDown={onInputKeyDown}
        />
        <span className="window-search-shortcut" aria-hidden="true">
          {shortcut_hint}
        </span>
      </label>
      <button
        type="button"
        className="window-search-filter"
        aria-label="Filter window content"
        disabled={!on_filter_click}
        onClick={(): void => {
          if (on_filter_click) {
            on_filter_click();
          }
        }}
      >
        <FunnelSimple size={14} aria-hidden="true" />
        Filter
      </button>
    </div>
  );
}
