"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Brain, FileText, FolderKanban, Globe, Search } from "lucide-react";
import { useWindowRegistry } from "../../lib/window-registry/window-registry-provider";

const PAGE_BAR_ICON_SIZE = 17;

const DEFAULT_TIMEZONE_OPTIONS: readonly string[] = [
  "UTC",
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/New_York",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Athens",
  "Africa/Johannesburg",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Pacific/Auckland",
];

export function PageBarComp(): JSX.Element {
  const { actions } = useWindowRegistry();

  const local_timezone = useMemo((): string => {
    try {
      const resolved_timezone =
        Intl.DateTimeFormat().resolvedOptions().timeZone;
      return resolved_timezone || "UTC";
    } catch {
      return "UTC";
    }
  }, []);

  const timezone_options = useMemo((): string[] => {
    const all_timezones = new Set<string>(DEFAULT_TIMEZONE_OPTIONS);
    all_timezones.add(local_timezone);
    return Array.from(all_timezones);
  }, [local_timezone]);

  const [current_time, setCurrentTime] = useState<Date>(() => new Date());
  const [selected_timezone, setSelectedTimezone] =
    useState<string>(local_timezone);
  const [is_timezone_open, setIsTimezoneOpen] = useState<boolean>(false);
  const timezone_wrap_ref = React.useRef<HTMLDivElement | null>(null);

  useEffect((): (() => void) => {
    const interval_id = window.setInterval((): void => {
      setCurrentTime(new Date());
    }, 1000);

    return (): void => {
      window.clearInterval(interval_id);
    };
  }, []);

  useEffect((): (() => void) => {
    const onDocumentPointerDown = (event: MouseEvent): void => {
      if (!timezone_wrap_ref.current) {
        return;
      }

      if (!timezone_wrap_ref.current.contains(event.target as Node)) {
        setIsTimezoneOpen(false);
      }
    };

    document.addEventListener("mousedown", onDocumentPointerDown);

    return (): void => {
      document.removeEventListener("mousedown", onDocumentPointerDown);
    };
  }, []);

  const resolved_timezone = useMemo((): string => {
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: selected_timezone }).format(
        current_time,
      );
      return selected_timezone;
    } catch {
      return "UTC";
    }
  }, [current_time, selected_timezone]);

  const formatted_date = useMemo((): string => {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "2-digit",
      timeZone: resolved_timezone,
    }).format(current_time);
  }, [current_time, resolved_timezone]);

  const formatted_time = useMemo((): string => {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: resolved_timezone,
    }).format(current_time);
  }, [current_time, resolved_timezone]);

  const onTimezoneChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ): void => {
    setSelectedTimezone(event.target.value);
    setIsTimezoneOpen(false);
  };

  const onTimezoneTriggerClick = (): void => {
    setIsTimezoneOpen(
      (previous_is_open: boolean): boolean => !previous_is_open,
    );
  };

  const onNexusClick = (): void => {
    actions.openWindowByAppKey("ask-eric");
  };

  return (
    <header className="menubar" role="banner">
      <div className="mb-brand" tabIndex={0}>
        <div className="mb-logo">
          <img
            className="mb-logo-img"
            src="/eric-lackore-logo.svg"
            alt="Eric Lackore logo"
          />
        </div>
        <span className="mb-brand-name">Eric Lackore Jr</span>
      </div>

      <nav className="mb-nav" aria-label="Primary">
        <button type="button" className="mb-nav-item">
          <FileText
            className="mb-nav-icon mb-nav-icon-files"
            aria-hidden="true"
            size={PAGE_BAR_ICON_SIZE}
          />
          Files
        </button>
        <button type="button" className="mb-nav-item">
          <Brain
            className="mb-nav-icon mb-nav-icon-skills"
            aria-hidden="true"
            size={PAGE_BAR_ICON_SIZE}
          />
          Skills
        </button>
        <button type="button" className="mb-nav-item">
          <FolderKanban
            className="mb-nav-icon mb-nav-icon-projects"
            aria-hidden="true"
            size={PAGE_BAR_ICON_SIZE}
          />
          Projects
        </button>
      </nav>

      <div className="mb-right">
        <button type="button" className="mb-search-ic" aria-label="Search">
          <Search
            className="mb-search-icon"
            aria-hidden="true"
            size={PAGE_BAR_ICON_SIZE}
          />
        </button>

        <div className="mb-clock-wrap" ref={timezone_wrap_ref}>
          <div className="mb-dt" aria-live="polite">
            <strong>{formatted_date}</strong> {formatted_time}
          </div>

          <button
            type="button"
            className="mb-timezone-trigger"
            aria-label="Open timezone chooser"
            onClick={onTimezoneTriggerClick}
          >
            <Globe
              className="mb-timezone-icon"
              size={PAGE_BAR_ICON_SIZE}
              aria-hidden="true"
            />
          </button>

          {is_timezone_open ? (
            <div className="mb-timezone-select-pop">
              <label htmlFor="mb-timezone-select" className="sr-only">
                Timezone chooser
              </label>
              <select
                id="mb-timezone-select"
                className="mb-timezone-select"
                aria-label="Timezone chooser"
                value={selected_timezone}
                onChange={onTimezoneChange}
              >
                {timezone_options.map((timezone_name: string) => {
                  return (
                    <option key={timezone_name} value={timezone_name}>
                      {timezone_name}
                    </option>
                  );
                })}
              </select>
            </div>
          ) : null}
        </div>

        <div className="mb-sep mb-sep-time-nexus" aria-hidden="true" />

        <button
          type="button"
          className="mb-eric"
          aria-label="Open Nexus assistant"
          onClick={onNexusClick}
        >
          <span className="mb-eric-txt">NEXUS</span>
          <img
            className="mb-eric-logo"
            src="/nexus-logo.svg"
            alt=""
            aria-hidden="true"
          />
        </button>
      </div>
    </header>
  );
}
