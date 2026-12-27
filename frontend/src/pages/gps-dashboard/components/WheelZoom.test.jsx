import { act, cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MapContainer } from "react-leaflet";
import WheelZoom from "./WheelZoom";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("enables wheel zoom on an existing map and prevents page scrolling without Shift", () => {
  vi.useFakeTimers();
  let map;
  const content = (enabled) => (
    <MapContainer ref={(instance) => { if (instance) map = instance; }}
      center={[23.8103, 90.4125]} zoom={7} scrollWheelZoom={false}
      zoomAnimation={false}>
      {enabled && <WheelZoom />}
    </MapContainer>
  );
  const view = render(content(false));
  expect(map.scrollWheelZoom.enabled()).toBe(false);
  view.rerender(content(true));
  expect(map.scrollWheelZoom.enabled()).toBe(true);

  const wheel = (deltaY) => {
    const event = new WheelEvent("wheel", { deltaY, bubbles: true, cancelable: true });
    act(() => {
      map.getContainer().dispatchEvent(event);
      vi.advanceTimersByTime(100);
    });
    expect(event.defaultPrevented).toBe(true);
  };
  wheel(-60);
  expect(map.getZoom()).toBeGreaterThan(7);
  const zoomedIn = map.getZoom();
  wheel(60);
  expect(map.getZoom()).toBeLessThan(zoomedIn);

  view.rerender(content(false));
  expect(map.scrollWheelZoom.enabled()).toBe(false);
});
