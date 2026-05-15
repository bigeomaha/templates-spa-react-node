// @vitest-environment jsdom
import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { NexusProviderSelectorComp } from "./nexus-provider-selector-comp";

describe("[NexusProviderSelectorComp]", () => {
  describe("happy path", () => {
    it("should render a single provider-model control", () => {
      const on_change = vi.fn();

      render(
        <NexusProviderSelectorComp
          provider="gpt"
          model="gpt-4.1-mini"
          is_disabled={false}
          on_change={on_change}
        />,
      );

      expect(
        screen.getByLabelText("Select AI provider and model"),
      ).toBeInTheDocument();
    });
  });

  describe("error cases", () => {
    it("should disable controls when request is inflight", () => {
      const on_change = vi.fn();

      render(
        <NexusProviderSelectorComp
          provider="gpt"
          model="gpt-4.1-mini"
          is_disabled={true}
          on_change={on_change}
        />,
      );

      expect(
        screen.getByLabelText("Select AI provider and model"),
      ).toBeDisabled();
    });
  });

  describe("boundary conditions", () => {
    it("should change provider and model together from one selection", () => {
      const on_change = vi.fn();

      render(
        <NexusProviderSelectorComp
          provider="gpt"
          model="gpt-4.1-mini"
          is_disabled={false}
          on_change={on_change}
        />,
      );

      fireEvent.change(screen.getByLabelText("Select AI provider and model"), {
        target: { value: "claude|claude-3-5-haiku-latest" },
      });

      expect(on_change).toHaveBeenCalledWith(
        "claude",
        "claude-3-5-haiku-latest",
      );
    });
  });
});
