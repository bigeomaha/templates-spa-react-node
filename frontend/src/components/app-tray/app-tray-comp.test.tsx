// @vitest-environment jsdom

import React from "react";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { AppTrayComp } from "./app-tray-comp";

afterEach((): void => {
  cleanup();
});

describe("[AppTrayComp]", () => {
  describe("happy path", () => {
    it("should render dock navigation and seven visible app icon buttons", () => {
      render(<AppTrayComp />);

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
      render(<AppTrayComp />);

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
      render(<AppTrayComp />);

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
      render(<AppTrayComp />);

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
  });
});
