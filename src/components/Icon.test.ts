// @vitest-environment jsdom
import { render } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Icon from "./Icon.svelte";

describe("Icon", () => {
  it("renders the named icon as inline SVG", () => {
    const { container } = render(Icon, { name: "play" });
    expect(container.innerHTML).toContain("<svg");
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });

  it("renders the shelf category icons", () => {
    for (const name of ["shelf", "file", "image"] as const) {
      const { container, unmount } = render(Icon, { name });
      expect(container.innerHTML).toContain("<svg");
      unmount();
    }
  });
});
