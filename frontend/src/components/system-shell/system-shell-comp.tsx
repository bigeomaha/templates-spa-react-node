"use client";

import React from "react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { AppTrayComp } from "../app-tray/app-tray-comp";
import { PageBarComp } from "../page-bar/page-bar-comp";

interface ISystemShellCompProps {
  children: ReactNode;
  lockout_message?: string;
}

const LOCKOUT_MEDIA_QUERY = "(max-width: 767px)";

const getIsLockout = (): boolean => {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }

  return window.matchMedia(LOCKOUT_MEDIA_QUERY).matches;
};

export function SystemShellComp({
  children,
  lockout_message = "Viewport too small - this portfolio is optimized for tablets and larger.",
}: ISystemShellCompProps): JSX.Element {
  const [is_lockout, setIsLockout] = useState<boolean>(getIsLockout);

  useEffect((): (() => void) | void => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }

    const media_query_list = window.matchMedia(LOCKOUT_MEDIA_QUERY);

    const onMediaQueryChange = (event: MediaQueryListEvent): void => {
      setIsLockout(event.matches);
    };

    setIsLockout(media_query_list.matches);
    media_query_list.addEventListener("change", onMediaQueryChange);

    return (): void => {
      media_query_list.removeEventListener("change", onMediaQueryChange);
    };
  }, []);

  return (
    <div className="desktop" data-testid="system-shell">
      <div className="wp" aria-hidden="true" />

      {is_lockout ? (
        <div
          className="shell-lockout"
          role="status"
          aria-live="polite"
          data-testid="shell-lockout"
        >
          {lockout_message}
        </div>
      ) : (
        <div className="shell-frame">
          <PageBarComp />
          <main className="shell-main">{children}</main>
          <AppTrayComp />
        </div>
      )}
    </div>
  );
}
