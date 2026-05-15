// @vitest-environment jsdom

import React from "react";
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SystemShellComp } from "./system-shell-comp";

const LOCKOUT_MEDIA_QUERY = "(max-width: 767px)";

const setMatchMedia = (is_lockout: boolean): void => {
  const match_media_mock = (query: string): MediaQueryList => {
    const does_match = query === LOCKOUT_MEDIA_QUERY ? is_lockout : false;

    return {
      matches: does_match,
      media: query,
      onchange: null,
      addListener: (): void => undefined,
      removeListener: (): void => undefined,
      addEventListener: (): void => undefined,
      removeEventListener: (): void => undefined,
      dispatchEvent: (): boolean => true,
    };
  };

  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: vi.fn(match_media_mock),
  });
};

beforeEach((): void => {
  setMatchMedia(false);
});

afterEach((): void => {
  window.localStorage.clear();
  cleanup();
  vi.restoreAllMocks();
});

describe("[SystemShellComp]", () => {
  describe("happy path", () => {
    it("should render wallpaper, menubar, app tray, and main content", () => {
      render(
        <SystemShellComp>
          <p>Center content</p>
        </SystemShellComp>,
      );

      expect(screen.getByTestId("system-shell")).toBeInTheDocument();
      expect(screen.getByRole("banner")).toBeInTheDocument();
      expect(
        screen.getByRole("navigation", { name: "App tray" }),
      ).toBeInTheDocument();
      expect(screen.getByRole("main")).toHaveTextContent("Center content");
    });

    it("should keep shell bars visible at tablet width contracts", () => {
      setMatchMedia(false);

      render(
        <SystemShellComp>
          <p>Tablet content</p>
        </SystemShellComp>,
      );

      expect(screen.getByRole("banner")).toBeInTheDocument();
      expect(
        screen.getByRole("navigation", { name: "App tray" }),
      ).toBeInTheDocument();
      expect(screen.queryByTestId("shell-lockout")).not.toBeInTheDocument();
    });
  });

  describe("error cases", () => {
    it("should render with no children without throwing", () => {
      render(<SystemShellComp>{null}</SystemShellComp>);

      expect(screen.getByRole("main")).toBeInTheDocument();
      expect(
        screen.getByRole("region", { name: "Window layer" }),
      ).toBeInTheDocument();
    });
  });

  describe("boundary conditions", () => {
    it("should replace shell bars with lockout content below 768px", () => {
      setMatchMedia(true);

      render(<SystemShellComp>Body</SystemShellComp>);

      expect(screen.getByRole("status")).toHaveTextContent(
        "Viewport too small - this portfolio is optimized for tablets and larger.",
      );
      expect(screen.queryByRole("banner")).not.toBeInTheDocument();
      expect(
        screen.queryByRole("navigation", { name: "App tray" }),
      ).not.toBeInTheDocument();
      expect(screen.queryByRole("main")).not.toBeInTheDocument();
    });

    it("should allow a custom lockout message", () => {
      setMatchMedia(true);

      render(
        <SystemShellComp lockout_message="Custom lockout text">
          Body
        </SystemShellComp>,
      );

      expect(screen.getByText("Custom lockout text")).toBeInTheDocument();
    });
  });
});
