// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import MiniSlider from "./MiniSlider.svelte";

afterEach(cleanup);

describe("MiniSlider", () => {
  it("exposes a named slider and supports keyboard adjustments", async () => {
    const onChange = vi.fn();
    const { getByRole } = render(MiniSlider, {
      value: 50,
      max: 100,
      label: "Volume",
      onChange
    });

    const slider = getByRole("slider", { name: "Volume" });
    expect(slider.getAttribute("aria-valuenow")).toBe("50");
    expect(slider.getAttribute("tabindex")).toBe("0");

    await fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith(51);

    await fireEvent.keyDown(slider, { key: "Home" });
    expect(onChange).toHaveBeenCalledWith(0);
  });

  it("stays out of the tab order when readonly", () => {
    const { queryByRole } = render(MiniSlider, {
      value: 40,
      max: 100,
      readonly: true
    });

    expect(queryByRole("slider")).toBeNull();
  });
});
