// @vitest-environment jsdom

import React from "react";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { WindowRegistryProvider } from "../../lib/window-registry/window-registry-provider";
import type { IWindowDefinition } from "../../lib/window-registry/window-registry.types";
import { AppTrayComp } from "./app-tray-comp";

const definitions: IWindowDefinition[] = [
  {
    window_id: "projects-window",
    app_key: "projects",
    title: "Projects",
    window_title_html: '<span class="window-title-primary">Projects</span>',
    can_show_search: true,
    is_search_visible_by_default: true,
    search_placeholder: "Search projects",
    default_position: { x: 24, y: 24 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): React.ReactNode => <p>Projects</p>,
  },
  {
    window_id: "ask-eric-window",
    app_key: "ask-eric",
    title: "Ask ERIC",
    window_title_html:
      '<span class="window-title-primary">Ask</span><span class="window-title-divider">/</span><span class="window-title-secondary">ERIC</span>',
    can_show_search: true,
    is_search_visible_by_default: true,
    search_placeholder: "Search",
    default_position: { x: 24, y: 24 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): React.ReactNode => <p>Ask ERIC</p>,
  },
  {
    window_id: "skills-monitor-window",
    app_key: "skills-monitor",
    title: "Skills Monitor",
    window_title_html:
      '<span class="window-title-primary">Skills Monitor</span>',
    can_show_search: true,
    is_search_visible_by_default: false,
    search_placeholder: "Search",
    default_position: { x: 24, y: 24 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): React.ReactNode => <p>Skills Monitor</p>,
  },
  {
    window_id: "career-timeline-window",
    app_key: "career-timeline",
    title: "Career Timeline",
    window_title_html:
      '<span class="window-title-primary">Career Timeline</span>',
    can_show_search: true,
    is_search_visible_by_default: false,
    search_placeholder: "Search",
    default_position: { x: 24, y: 24 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): React.ReactNode => <p>Career Timeline</p>,
  },
  {
    window_id: "contact-me-window",
    app_key: "contact-me",
    title: "Contact Me",
    window_title_html: '<span class="window-title-primary">Contact Me</span>',
    can_show_search: false,
    is_search_visible_by_default: false,
    search_placeholder: "",
    default_position: { x: 24, y: 24 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): React.ReactNode => <p>Contact</p>,
  },
  {
    window_id: "screenshots-window",
    app_key: "screenshots",
    title: "Screenshots",
    window_title_html: '<span class="window-title-primary">Screenshots</span>',
    can_show_search: true,
    is_search_visible_by_default: false,
    search_placeholder: "Search",
    default_position: { x: 24, y: 24 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): React.ReactNode => <p>Screenshots</p>,
  },
  {
    window_id: "resumes-docs-window",
    app_key: "resumes-docs",
    title: "Resumes and Docs",
    window_title_html:
      '<span class="window-title-primary">Resumes and Docs</span>',
    can_show_search: true,
    is_search_visible_by_default: false,
    search_placeholder: "Search",
    default_position: { x: 24, y: 24 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): React.ReactNode => <p>Docs</p>,
  },
  {
    window_id: "about-eric-window",
    app_key: "about-eric",
    title: "About Eric",
    window_title_html: '<span class="window-title-primary">About Eric</span>',
    can_show_search: true,
    is_search_visible_by_default: true,
    search_placeholder: "Search",
    default_position: { x: 24, y: 24 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): React.ReactNode => <p>About</p>,
  },
];

const renderWithProvider = (): void => {
  render(
    <WindowRegistryProvider window_definitions={definitions}>
      <AppTrayComp />
    </WindowRegistryProvider>,
  );
};

afterEach((): void => {
  window.localStorage.clear();
  cleanup();
});

describe("[AppTrayComp]", () => {
  describe("happy path", () => {
    it("should render dock navigation and seven visible app icon buttons", () => {
      renderWithProvider();

      expect(
        screen.getByRole("navigation", { name: "App tray" }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Scroll dock left" }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Scroll dock right" }),
      ).toBeInTheDocument();

      const icon_buttons = screen.getAllByRole("button").filter((button) => {
        return (
          button.getAttribute("aria-label") !== "Scroll dock left" &&
          button.getAttribute("aria-label") !== "Scroll dock right"
        );
      });

      expect(icon_buttons).toHaveLength(7);
      expect(screen.getByRole("button", { name: "Projects" })).toHaveAttribute(
        "data-center",
        "true",
      );
    });

    it("should render a tooltip element inside each icon button", () => {
      renderWithProvider();

      const icon_buttons = screen.getAllByRole("button").filter((button) => {
        return (
          button.getAttribute("aria-label") !== "Scroll dock left" &&
          button.getAttribute("aria-label") !== "Scroll dock right"
        );
      });

      icon_buttons.forEach((button) => {
        const tooltip = button.querySelector(".d-icon-tooltip");
        expect(tooltip).toBeInTheDocument();
        expect(tooltip).toHaveTextContent(
          button.getAttribute("aria-label") ?? "",
        );
      });
    });
  });

  describe("error cases", () => {
    it("should recenter on clicked non-center app using data-center", () => {
      renderWithProvider();

      fireEvent.click(screen.getByRole("button", { name: "Ask ERIC" }));

      expect(screen.getByRole("button", { name: "Ask ERIC" })).toHaveAttribute(
        "data-center",
        "true",
      );
      expect(document.querySelector(".dock-icons")).toBeInTheDocument();
    });
  });

  describe("boundary conditions", () => {
    it("should move centered icon with scroll buttons", () => {
      renderWithProvider();

      fireEvent.click(
        screen.getByRole("button", { name: "Scroll dock right" }),
      );
      expect(screen.getByRole("button", { name: "Ask ERIC" })).toHaveAttribute(
        "data-center",
        "true",
      );

      fireEvent.click(screen.getByRole("button", { name: "Scroll dock left" }));
      expect(screen.getByRole("button", { name: "Projects" })).toHaveAttribute(
        "data-center",
        "true",
      );
    });

    it("should open centered app when center icon is clicked", () => {
      renderWithProvider();

      fireEvent.click(screen.getByRole("button", { name: "Projects" }));

      expect(screen.getByRole("button", { name: "Projects" })).toHaveAttribute(
        "data-center",
        "true",
      );
      expect(document.querySelector(".icon-dot")).toBeInTheDocument();
    });
  });
});
