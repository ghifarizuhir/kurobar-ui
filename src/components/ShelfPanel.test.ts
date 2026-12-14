// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import ShelfPanel from "./ShelfPanel.svelte";

afterEach(cleanup);

describe("ShelfPanel", () => {
  it("lists rows and removes with the uuid", async () => {
    const onRemove = vi.fn();
    const { getByText, getByRole } = render(ShelfPanel, {
      items: [
        {
          uuid: "b",
          kind: "file",
          display_name: "report.pdf",
          mime: "application/pdf",
          size_bytes: 820 * 1024,
          width: null,
          height: null,
          created_at: 1_000,
          file_path: "/x",
          thumb_path: null,
          file_url: "asset://x",
          thumb_url: null
        },
        {
          uuid: "a",
          kind: "screenshot",
          display_name: "shot.png",
          mime: "image/png",
          size_bytes: 1_400_000,
          width: 1280,
          height: 720,
          created_at: 900,
          file_path: "/y",
          thumb_path: "/y.png",
          file_url: "asset://y",
          thumb_url: "asset://y.png"
        }
      ],
      stats: {
        count: 2,
        total_bytes: 1_400_000 + 820 * 1024,
        max_items: 20,
        max_total_bytes: 1_073_741_824
      },
      onRemove,
      onClear: vi.fn(),
      onClose: vi.fn()
    });
    expect(getByText("report.pdf")).toBeTruthy();
    await fireEvent.click(getByRole("button", { name: "Remove report.pdf" }));
    expect(onRemove).toHaveBeenCalledWith("b");
  });

  it("asks for confirmation before clearing", async () => {
    const onClear = vi.fn();
    const { getByRole, getByText } = render(ShelfPanel, {
      items: [],
      stats: { count: 0, total_bytes: 0, max_items: 20, max_total_bytes: 100 },
      onRemove: vi.fn(),
      onClear,
      onClose: vi.fn()
    });
    await fireEvent.click(getByRole("button", { name: "Clear all" }));
    expect(getByText("Clear all?")).toBeTruthy();
    await fireEvent.click(getByRole("button", { name: "Confirm clear" }));
    expect(onClear).toHaveBeenCalledOnce();
  });

  it("shows the empty state and closes", async () => {
    const onClose = vi.fn();
    const { getByText, getByRole } = render(ShelfPanel, {
      items: [],
      stats: { count: 0, total_bytes: 0, max_items: 20, max_total_bytes: 100 },
      onRemove: vi.fn(),
      onClear: vi.fn(),
      onClose
    });
    expect(getByText("Shelf is empty")).toBeTruthy();
    expect(getByText("Drag files to the notch")).toBeTruthy();
    await fireEvent.click(getByRole("button", { name: "Close shelf" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
