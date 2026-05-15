// @vitest-environment jsdom
import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { NexusChatComp } from "./nexus-chat-comp";

const makeStream = (): ReadableStream<Uint8Array> => {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(controller): void {
      controller.enqueue(
        encoder.encode(
          'event: start\\ndata: {"provider_used":"gpt","model_used":"gpt-4.1-mini"}\\n\\n',
        ),
      );
      controller.enqueue(
        encoder.encode(
          'event: delta\\ndata: {"text":"Hello from Nexus"}\\n\\n',
        ),
      );
      controller.enqueue(
        encoder.encode('event: done\\ndata: {"completed":true}\\n\\n'),
      );
      controller.close();
    },
  });
};

describe("[NexusChatComp]", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        return {
          ok: true,
          body: makeStream(),
          json: async () => ({ success: true }),
        } as unknown as Response;
      }),
    );
  });

  describe("happy path", () => {
    it("should transition from welcome to chat", async () => {
      render(<NexusChatComp api_base_url="http://localhost:4001" />);

      fireEvent.click(screen.getByText("Start chat"));

      await waitFor(() => {
        expect(screen.getByLabelText("Nexus prompt")).toBeInTheDocument();
      });
    });
  });

  describe("error cases", () => {
    it("should ignore empty prompt submissions", async () => {
      render(<NexusChatComp api_base_url="http://localhost:4001" />);

      fireEvent.click(screen.getByText("Start chat"));
      fireEvent.click(screen.getByText("send"));

      await waitFor(() => {
        expect(screen.queryByText("YOU")).not.toBeInTheDocument();
      });
    });
  });

  describe("boundary conditions", () => {
    it("should render streamed assistant text", async () => {
      render(<NexusChatComp api_base_url="http://localhost:4001" />);

      fireEvent.click(screen.getByText("Start chat"));

      const input = await screen.findByLabelText("Nexus prompt");
      fireEvent.change(input, { target: { value: "hello" } });
      fireEvent.click(screen.getByText("send"));

      await waitFor(() => {
        expect(screen.getByText(/Hello from Nexus/i)).toBeInTheDocument();
      });
    });
  });
});
