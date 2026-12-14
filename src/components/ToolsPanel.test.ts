// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import ToolsPanel from "./ToolsPanel.svelte";

afterEach(cleanup);

describe("ToolsPanel", () => {
  it("routes to AI Usage, Settings, and Open Hub", async () => {
    const onSelectTool = vi.fn();
    const onOpenHub = vi.fn();
    const { getByRole } = render(ToolsPanel, { onSelectTool, onOpenHub });

    await fireEvent.click(getByRole("button", { name: /AI Usage/ }));
    await fireEvent.click(getByRole("button", { name: /Settings/ }));
    await fireEvent.click(getByRole("button", { name: /Open Hub/ }));

    expect(onSelectTool).toHaveBeenNthCalledWith(1, "ai");
    expect(onSelectTool).toHaveBeenNthCalledWith(2, "settings");
    expect(onOpenHub).toHaveBeenCalledOnce();
  });
});
