// @vitest-environment jsdom

import React from "react";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { WindowFrameComp } from "./window-frame-comp";

afterEach((): void => {
  cleanup();
  vi.restoreAllMocks();
});

describe("[WindowFrameComp]", () => {
  const on_focus = vi.fn<[string], void>();
  const on_close = vi.fn<[string], void>();
  const on_minimize = vi.fn<[string], void>();
  const on_maximize_toggle = vi.fn<
    [string, { width: number; height: number }],
    void
  >();
  const on_move = vi.fn<[string, { x: number; y: number }], void>();
  const on_resize = vi.fn<
    [string, { width: number; height: number }, { x: number; y: number }?],
    void
  >();
  const on_search_change = vi.fn<[string, string], void>();

  const base_props = {
    window_id: "about-eric-window",
    title: "About Eric",
    is_active: true,
    is_open: true,
    is_minimized: false,
    is_maximized: false,
    z_index: 399,
    position: { x: 20, y: 20 },
    size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    can_show_search: true,
    is_search_visible: true,
    search_query: "",
    search_placeholder: "Search",
    desktop_bounds: { width: 1200, height: 800 },
    on_focus,
    on_close,
    on_minimize,
    on_maximize_toggle,
    on_move,
    on_resize,
    on_search_change,
  };

  describe("happy path", () => {
    it("should render title and content with controls", () => {
      render(
        <WindowFrameComp {...base_props}>
          <p>Window content</p>
        </WindowFrameComp>,
      );

      expect(screen.getByLabelText("About Eric")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Minimize window" }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Maximize window" }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Close window" }),
      ).toBeInTheDocument();
      expect(screen.getByText("Window content")).toBeInTheDocument();
    });

    it("should trigger minimize and maximize handlers", () => {
      render(
        <WindowFrameComp {...base_props}>
          <p>Window content</p>
        </WindowFrameComp>,
      );

      fireEvent.click(screen.getByRole("button", { name: "Minimize window" }));
      fireEvent.click(screen.getByRole("button", { name: "Maximize window" }));

      expect(on_minimize).toHaveBeenCalledWith("about-eric-window");
      expect(on_maximize_toggle).toHaveBeenCalledWith(
        "about-eric-window",
        base_props.desktop_bounds,
      );
    });
  });

  describe("error cases", () => {
    it("should render nothing for minimized windows", () => {
      const { container } = render(
        <WindowFrameComp {...base_props} is_minimized>
          <p>Window content</p>
        </WindowFrameComp>,
      );

      expect(container).toBeEmptyDOMElement();
    });
  });

  describe("boundary conditions", () => {
    it("should start close animation and then call close", () => {
      vi.useFakeTimers();

      render(
        <WindowFrameComp {...base_props}>
          <p>Window content</p>
        </WindowFrameComp>,
      );

      fireEvent.click(screen.getByRole("button", { name: "Close window" }));
      vi.advanceTimersByTime(170);

      expect(on_close).toHaveBeenCalledWith("about-eric-window");
    });
  });
});
