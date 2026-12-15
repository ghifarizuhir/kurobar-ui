// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import ToolsPanel from "./ToolsPanel.svelte";

afterEach(cleanup);

describe("ToolsPanel", () => {
  it("routes to AI Usage and Open Hub", async () => {
    const onSelectTool = vi.fn();
    const onOpenHub = vi.fn();
    const { getByRole, queryByRole } = render(ToolsPanel, { onSelectTool, onOpenHub });

    expect(queryByRole("button", { name: /^Settings/ })).toBeNull();
    await fireEvent.click(getByRole("button", { name: /AI Usage/ }));
    await fireEvent.click(getByRole("button", { name: /Open Hub/ }));

    expect(onSelectTool).toHaveBeenCalledOnce();
    expect(onSelectTool).toHaveBeenCalledWith("ai");
    expect(onOpenHub).toHaveBeenCalledOnce();
  });
});
