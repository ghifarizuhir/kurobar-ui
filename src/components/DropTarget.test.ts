// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it } from "vitest";
import DropTarget from "./DropTarget.svelte";

afterEach(cleanup);

describe("DropTarget", () => {
  it("shows the count for a valid batch", () => {
    const { getByText } = render(DropTarget, {
      fileCount: 2,
      validation: { ok: true, count: 2, total_bytes: 2048, error: null }
    });
    expect(getByText("Release to add 2 files")).toBeTruthy();
  });

  it("shows the rejection reason", () => {
    const { getByText } = render(DropTarget, {
      fileCount: 1,
      validation: { ok: false, count: 1, total_bytes: 0, error: "Folders aren't supported." }
    });
    expect(getByText("Folders aren't supported.")).toBeTruthy();
    expect(getByText("Add to shelf")).toBeTruthy();
  });

  it("prompts when no files are over the target", () => {
    const { getByText } = render(DropTarget, { fileCount: 0, validation: null });
    expect(getByText("Drop files to add them to the shelf")).toBeTruthy();
  });
});
