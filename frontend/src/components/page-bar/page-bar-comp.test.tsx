// @vitest-environment jsdom

import React from "react";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PageBarComp } from "./page-bar-comp";

afterEach((): void => {
  vi.useRealTimers();
  cleanup();
});

describe("[PageBarComp]", () => {
  describe("happy path", () => {
    it("should render menubar brand nav items and a live clock", () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-05-15T12:34:56.000Z"));

      render(<PageBarComp />);

      expect(screen.getByRole("banner")).toBeInTheDocument();
      expect(screen.getByText("Eric Lackore Jr")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Files/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Skills/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Projects/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/(?:[1-9]|1[0-2]):\d{2} [AP]M/i),
      ).toBeInTheDocument();
      expect(screen.queryByText(/Mon May 11/i)).not.toBeInTheDocument();
    });
  });

  describe("error cases", () => {
    it("should render status controls and toggle the timezone chooser", () => {
      render(<PageBarComp />);

      expect(
        screen.getByRole("button", { name: /Search/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Open Nexus assistant/i }),
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", { name: /Open timezone chooser/i }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("combobox", { name: /Timezone chooser/i }),
      ).not.toBeInTheDocument();

      fireEvent.click(
        screen.getByRole("button", { name: /Open timezone chooser/i }),
      );

      expect(
        screen.getByRole("combobox", { name: /Timezone chooser/i }),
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
