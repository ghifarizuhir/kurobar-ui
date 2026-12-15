// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import ToolsPanel from "./ToolsPanel.svelte";

afterEach(cleanup);

describe("ToolsPanel", () => {
  it("routes to Open Hub without AI Usage or Settings rows", async () => {
    const onOpenHub = vi.fn();
    const { getByRole, queryByRole } = render(ToolsPanel, { onOpenHub });

    expect(queryByRole("button", { name: /^Settings/ })).toBeNull();
    expect(queryByRole("button", { name: /^AI Usage/ })).toBeNull();
    await fireEvent.click(getByRole("button", { name: /Open Hub/ }));

    expect(onOpenHub).toHaveBeenCalledOnce();
  });
});
