// @vitest-environment jsdom

import React from "react";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  WindowRegistryProvider,
  useWindowRegistry,
} from "../../lib/window-registry/window-registry-provider";
import type { IWindowDefinition } from "../../lib/window-registry/window-registry.types";
import { WindowHostComp } from "./window-host-comp";

const definitions: IWindowDefinition[] = [
  {
    window_id: "about-eric-window",
    app_key: "about-eric",
    title: "About Eric",
    window_title_html: '<span class="window-title-primary">About Eric</span>',
    can_show_search: true,
    is_search_visible_by_default: true,
    search_placeholder: "Search about Eric...",
    default_position: { x: 24, y: 24 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): React.ReactNode => <p>About content</p>,
  },
];

function TestOpenButtonComp(): JSX.Element {
  const { actions } = useWindowRegistry();

  return (
    <button
      type="button"
      onClick={(): void => actions.openWindowByAppKey("about-eric")}
    >
      Open About
    </button>
  );
}

afterEach((): void => {
  window.localStorage.clear();
  cleanup();
});

describe("[WindowHostComp]", () => {
  describe("happy path", () => {
    it("should render opened window after app-key invocation", () => {
      const desktop_ref = {
        current: document.createElement("div"),
      } as React.RefObject<HTMLDivElement | null>;

      render(
        <WindowRegistryProvider window_definitions={definitions}>
          <TestOpenButtonComp />
          <WindowHostComp desktop_ref={desktop_ref} is_lockout={false} />
        </WindowRegistryProvider>,
      );

      fireEvent.click(screen.getByRole("button", { name: "Open About" }));

      expect(screen.getByLabelText("About Eric")).toBeInTheDocument();
      expect(screen.getByText("About content")).toBeInTheDocument();
    });
  });

  describe("error cases", () => {
    it("should keep host hidden in lockout mode", () => {
      const desktop_ref = {
        current: document.createElement("div"),
      } as React.RefObject<HTMLDivElement | null>;

      render(
        <WindowRegistryProvider window_definitions={definitions}>
          <WindowHostComp desktop_ref={desktop_ref} is_lockout />
        </WindowRegistryProvider>,
      );

      expect(
        screen.queryByRole("region", { name: "Window layer" }),
      ).not.toBeInTheDocument();
    });
  });

  describe("boundary conditions", () => {
    it("should render window layer region after hydration", () => {
      const desktop_ref = {
        current: document.createElement("div"),
      } as React.RefObject<HTMLDivElement | null>;

      render(
        <WindowRegistryProvider window_definitions={definitions}>
          <WindowHostComp desktop_ref={desktop_ref} is_lockout={false} />
        </WindowRegistryProvider>,
      );

      expect(
        screen.getByRole("region", { name: "Window layer" }),
      ).toBeInTheDocument();
    });
  });
});
