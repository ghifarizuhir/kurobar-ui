// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { WidgetCard } from "../core/widgets";
import WidgetsPanel from "./WidgetsPanel.svelte";

afterEach(cleanup);

const prayer: WidgetCard = {
  id: "prayer",
  available: true,
  location_label: "Jakarta",
  date_label: "Tue, 15 Dec",
  next: { name: "Maghrib", time: "18:02", in_minutes: 20 },
  times: [
    { name: "Fajr", time: "04:08" },
    { name: "Dhuhr", time: "11:48" },
    { name: "Asr", time: "15:15" },
    { name: "Maghrib", time: "18:02" },
    { name: "Isha", time: "19:18" }
  ]
};

const weather: WidgetCard = {
  id: "weather",
  available: true,
  stale: false,
  location_label: "Jakarta",
  temperature_c: 28.4,
  bucket: "partly_cloudy",
  icon: "cloud-sun",
  high_c: 31,
  low_c: 24,
  precip_chance: 40,
  updated_at: 1_700_000_000,
  error: null
};

describe("WidgetsPanel", () => {
  it("shows an empty state with a manage action", async () => {
    const onManage = vi.fn();
    const { getByText, getByRole } = render(WidgetsPanel, { cards: [], onManage });

    expect(getByText("No widgets enabled")).toBeTruthy();
    await fireEvent.click(getByRole("button", { name: "Manage widgets" }));
    expect(onManage).toHaveBeenCalledOnce();
  });

  it("renders prayer details and the setup state", () => {
    const { getAllByText, getByText, queryByText } = render(WidgetsPanel, {
      cards: [prayer],
      onManage: vi.fn()
    });
    expect(getByText(/Next prayer/)).toBeTruthy();
    expect(getAllByText("Maghrib").length).toBeGreaterThanOrEqual(1);
    expect(getAllByText("18:02").length).toBeGreaterThanOrEqual(1);
    expect(getByText("0:20:00")).toBeTruthy();
    expect(getByText("Adhan")).toBeTruthy();
    expect(getByText("Fajr ✓")).toBeTruthy();
    expect(getByText("04:08")).toBeTruthy();
    expect(getByText("19:18")).toBeTruthy();
    expect(getByText(/Jakarta/)).toBeTruthy();
    expect(queryByText("1 of 1")).toBeNull();

    cleanup();
    const setup = render(WidgetsPanel, {
      cards: [
        {
          id: "prayer",
          available: false,
          location_label: null,
          date_label: null,
          next: null,
          times: []
        }
      ],
      onManage: vi.fn()
    });
    expect(setup.getByText("Set location in Hub")).toBeTruthy();
    expect(setup.queryByText("Maghrib 18:02")).toBeNull();
  });

  it("renders weather, stale, unavailable, and setup states", () => {
    const baseProps = { onManage: vi.fn() };
    const { getByText } = render(WidgetsPanel, { cards: [weather], ...baseProps });
    expect(getByText("28°")).toBeTruthy();
    expect(getByText("Partly cloudy")).toBeTruthy();
    expect(getByText("High 31° · Low 24°")).toBeTruthy();
    expect(getByText("Rain 40%")).toBeTruthy();

    cleanup();
    const stale = render(WidgetsPanel, {
      cards: [{ ...weather, stale: true }],
      ...baseProps
    });
    expect(stale.getByText(/Updated/)).toBeTruthy();

    cleanup();
    const unavailable = render(WidgetsPanel, {
      cards: [
        {
          ...weather,
          available: false,
          error: "Weather unavailable",
          temperature_c: null,
          bucket: null,
          icon: null,
          high_c: null,
          low_c: null,
          precip_chance: null
        }
      ],
      ...baseProps
    });
    expect(unavailable.getByText("Weather unavailable")).toBeTruthy();

    cleanup();
    const fallback = render(WidgetsPanel, {
      cards: [
        {
          ...weather,
          available: false,
          error: null,
          temperature_c: null,
          bucket: null,
          icon: null,
          high_c: null,
          low_c: null,
          precip_chance: null
        }
      ],
      ...baseProps
    });
    expect(fallback.getByText("Weather unavailable")).toBeTruthy();

    cleanup();
    const setup = render(WidgetsPanel, {
      cards: [
        {
          ...weather,
          available: false,
          location_label: null,
          error: null,
          temperature_c: null,
          bucket: null,
          icon: null,
          high_c: null,
          low_c: null,
          precip_chance: null
        }
      ],
      ...baseProps
    });
    expect(setup.getByText("Set location in Hub")).toBeTruthy();
  });

  it("renders hijri, world clock, system, and ai usage cards", () => {
    const { getByText, unmount } = render(WidgetsPanel, {
      cards: [{ id: "hijri", weekday: "Tuesday", day: 5, month: "Rajab", year: 1448 }],
      onManage: vi.fn()
    });
    for (const text of ["Tuesday", "5", "Rajab", "1448"]) expect(getByText(text)).toBeTruthy();
    unmount();

    const clocks = render(WidgetsPanel, {
      cards: [
        {
          id: "world_clock",
          clocks: [{ label: "Tokyo", time: "21:00", day_offset: 1 }]
        }
      ],
      onManage: vi.fn()
    });
    expect(clocks.getByText("Tokyo")).toBeTruthy();
    expect(clocks.getByText("21:00")).toBeTruthy();
    expect(clocks.getByText("+1d")).toBeTruthy();
    cleanup();

    const emptyClocks = render(WidgetsPanel, {
      cards: [{ id: "world_clock", clocks: [] }],
      onManage: vi.fn()
    });
    expect(emptyClocks.getByText("Add a city in Hub")).toBeTruthy();
    cleanup();

    const system = render(WidgetsPanel, {
      cards: [
        {
          id: "system",
          cpu_percent: 23,
          memory_percent: 48,
          memory_used_mb: 4096,
          memory_total_mb: 8192
        }
      ],
      onManage: vi.fn()
    });
    expect(system.getByText("CPU")).toBeTruthy();
    expect(system.getByText("23%")).toBeTruthy();
    expect(system.getByText("Memory")).toBeTruthy();
    expect(system.getByText("4.0 of 8 GB · 48%")).toBeTruthy();
    cleanup();

    const ai = render(WidgetsPanel, {
      cards: [
        {
          id: "ai_usage",
          tools: [
            {
              id: "claude",
              name: "Claude",
              short_mark: "C",
              used_percent: 38,
              reset_label: "Resets in 2h",
              working: false,
              level: "ample"
            }
          ]
        }
      ],
      onManage: vi.fn()
    });
    expect(ai.getByText("Claude")).toBeTruthy();
    expect(ai.getByText("38%")).toBeTruthy();
    expect(ai.getByText("Resets in 2h")).toBeTruthy();
    cleanup();

    const emptyAi = render(WidgetsPanel, {
      cards: [{ id: "ai_usage", tools: [] }],
      onManage: vi.fn()
    });
    expect(emptyAi.getByText("No AI quotas or active sessions found.")).toBeTruthy();
  });

  it("navigates cards with dots and arrow keys", async () => {
    const { getByRole, getByText, container } = render(WidgetsPanel, {
      cards: [prayer, weather],
      onManage: vi.fn()
    });
    const section = container.querySelector(".widgets-panel") as HTMLElement;
    expect(section).toBeTruthy();
    expect(getByText(/Next prayer/)).toBeTruthy();

    await fireEvent.click(getByRole("button", { name: "Show Weather" }));
    expect(getByText("Partly cloudy")).toBeTruthy();

    await fireEvent.keyDown(section, { key: "ArrowRight" });
    expect(getByText("Partly cloudy")).toBeTruthy();

    await fireEvent.keyDown(section, { key: "ArrowLeft" });
    expect(getByText(/Next prayer/)).toBeTruthy();
  });

  it("clamps the index when cards shrink", async () => {
    const { container, getByText, rerender } = render(WidgetsPanel, {
      cards: [prayer, weather],
      onManage: vi.fn()
    });
    const section = container.querySelector(".widgets-panel") as HTMLElement;
    await fireEvent.keyDown(section, { key: "ArrowRight" });
    expect(getByText("Partly cloudy")).toBeTruthy();

    await rerender({ cards: [prayer], onManage: vi.fn() });
    expect(getByText(/Next prayer/)).toBeTruthy();
  });

  it("makes the panel focusable so arrow keys work with one card", async () => {
    const { container, getByText } = render(WidgetsPanel, {
      cards: [prayer],
      onManage: vi.fn()
    });
    const section = container.querySelector(".widgets-panel") as HTMLElement;
    expect(section.getAttribute("tabindex")).toBe("0");
    section.focus();
    expect(document.activeElement).toBe(section);
    await fireEvent.keyDown(section, { key: "ArrowRight" });
    expect(getByText(/Next prayer/)).toBeTruthy();
  });

  it("moves focus to the panel before arrow navigation with two cards", async () => {
    const { container, getByText } = render(WidgetsPanel, {
      cards: [prayer, weather],
      onManage: vi.fn()
    });
    const section = container.querySelector(".widgets-panel") as HTMLElement;
    section.focus();
    expect(document.activeElement).toBe(section);
    await fireEvent.keyDown(section, { key: "ArrowRight" });
    expect(getByText("Partly cloudy")).toBeTruthy();
  });

  it("notifies parent of active card id changes", async () => {
    const onActiveCardChange = vi.fn();
    const { container, rerender } = render(WidgetsPanel, {
      cards: [prayer, weather],
      onManage: vi.fn(),
      onActiveCardChange
    });
    expect(onActiveCardChange).toHaveBeenLastCalledWith("prayer");

    const section = container.querySelector(".widgets-panel") as HTMLElement;
    await fireEvent.keyDown(section, { key: "ArrowRight" });
    expect(onActiveCardChange).toHaveBeenLastCalledWith("weather");

    await rerender({ cards: [], onManage: vi.fn(), onActiveCardChange });
    expect(onActiveCardChange).toHaveBeenLastCalledWith(null);
  });

  it("cycles cards with prev and next arrow buttons without a counter", async () => {
    const { getByRole, getByText, queryByText } = render(WidgetsPanel, {
      cards: [prayer, weather],
      onManage: vi.fn()
    });

    await fireEvent.click(getByRole("button", { name: "Next widget" }));
    expect(getByText("Partly cloudy")).toBeTruthy();
    expect(queryByText("2 of 2")).toBeNull();

    await fireEvent.click(getByRole("button", { name: "Previous widget" }));
    expect(getByText(/Next prayer/)).toBeTruthy();
  });
});
