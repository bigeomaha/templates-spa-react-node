// @vitest-environment jsdom

import React from "react";
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { PageBarComp } from "./page-bar-comp";

afterEach((): void => {
  cleanup();
});

describe("[PageBarComp]", () => {
  describe("happy path", () => {
    it("should render menubar brand and nav items", () => {
      render(<PageBarComp />);

      expect(screen.getByRole("banner")).toBeInTheDocument();
      expect(screen.getByText("Eric Lackore")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Files/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Skills/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Projects/i }),
      ).toBeInTheDocument();
    });
  });

  describe("error cases", () => {
    it("should render status controls even without interaction handlers", () => {
      render(<PageBarComp />);

      expect(
        screen.getByRole("button", { name: /Search/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Open Nexus assistant/i }),
      ).toBeInTheDocument();
    });
  });

  describe("boundary conditions", () => {
    it("should keep a single header landmark", () => {
      render(<PageBarComp />);

      expect(screen.getAllByRole("banner")).toHaveLength(1);
    });
  });
});
