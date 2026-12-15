// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import ShelfPanel from "./ShelfPanel.svelte";

afterEach(cleanup);

function rows() {
  return [
    {
      uuid: "b",
      kind: "file" as const,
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
      kind: "screenshot" as const,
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
  ];
}

function stats(count = 2) {
  return {
    count,
    total_bytes: count === 0 ? 0 : 1_400_000 + 820 * 1024,
    max_items: 20,
    max_total_bytes: 1_073_741_824
  };
}

describe("ShelfPanel", () => {
  it("lists rows and removes with the uuid", async () => {
    const onRemove = vi.fn();
    const { getByText, getByRole } = render(ShelfPanel, {
      items: rows(),
      stats: stats(),
      onExport: vi.fn(),
      onRemove,
      onClear: vi.fn(),
      onClose: vi.fn()
    });
    expect(getByText("report.pdf")).toBeTruthy();
    await fireEvent.click(getByRole("button", { name: "Remove report.pdf" }));
    expect(onRemove).toHaveBeenCalledWith("b");
  });

  it("exports a row with its uuid", async () => {
    const onExport = vi.fn();
    const { getByRole } = render(ShelfPanel, {
      items: rows(),
      stats: stats(),
      onExport,
      onRemove: vi.fn(),
      onClear: vi.fn(),
      onClose: vi.fn()
    });
    await fireEvent.click(getByRole("button", { name: "Save a copy of report.pdf" }));
    expect(onExport).toHaveBeenCalledWith("b");
  });

  it("disables shelf actions while exporting", () => {
    const { getByRole } = render(ShelfPanel, {
      items: rows(),
      stats: stats(),
      exportingUuid: "a",
      onExport: vi.fn(),
      onRemove: vi.fn(),
      onClear: vi.fn(),
      onClose: vi.fn()
    });
    expect(
      (getByRole("button", { name: "Save a copy of report.pdf" }) as HTMLButtonElement).disabled
    ).toBe(true);
    expect((getByRole("button", { name: "Remove report.pdf" }) as HTMLButtonElement).disabled).toBe(
      true
    );
    expect((getByRole("button", { name: "Clear shelf" }) as HTMLButtonElement).disabled).toBe(true);
    expect((getByRole("button", { name: "Close shelf" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("shows export status and error in the message slot", () => {
    const statusView = render(ShelfPanel, {
      items: rows(),
      stats: stats(),
      status: "Saved a copy",
      onExport: vi.fn(),
      onRemove: vi.fn(),
      onClear: vi.fn(),
      onClose: vi.fn()
    });
    expect(statusView.getByText("Saved a copy")).toBeTruthy();
    statusView.unmount();

    const errorView = render(ShelfPanel, {
      items: rows(),
      stats: stats(),
      status: "Saved a copy",
      error: "Choose a folder outside KuroBar.",
      onExport: vi.fn(),
      onRemove: vi.fn(),
      onClear: vi.fn(),
      onClose: vi.fn()
    });
    expect(errorView.getByText("Choose a folder outside KuroBar.")).toBeTruthy();
    expect(errorView.queryByText("Saved a copy")).toBeNull();
  });

  it("asks for confirmation before clearing", async () => {
    const onClear = vi.fn();
    const { getByRole, getByText } = render(ShelfPanel, {
      items: [],
      stats: stats(0),
      onExport: vi.fn(),
      onRemove: vi.fn(),
      onClear,
      onClose: vi.fn()
    });
    await fireEvent.click(getByRole("button", { name: "Clear shelf" }));
    expect(getByText("Clear shelf?")).toBeTruthy();
    await fireEvent.click(getByRole("button", { name: "Clear shelf" }));
    expect(onClear).toHaveBeenCalledOnce();
  });

  it("shows the empty state and closes", async () => {
    const onClose = vi.fn();
    const { getByText, getByRole } = render(ShelfPanel, {
      items: [],
      stats: stats(0),
      onExport: vi.fn(),
      onRemove: vi.fn(),
      onClear: vi.fn(),
      onClose
    });
    expect(getByText("Shelf is empty")).toBeTruthy();
    expect(getByText("Drag files to the notch to add them.")).toBeTruthy();
    await fireEvent.click(getByRole("button", { name: "Close shelf" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
