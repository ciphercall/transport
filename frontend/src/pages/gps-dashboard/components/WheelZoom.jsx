import { useEffect } from "react";
import { useMap } from "react-leaflet";

export default function WheelZoom() {
  const map = useMap();

  useEffect(() => {
    // MapContainer options only apply when the map is first created.
    map.scrollWheelZoom.enable();
    return () => map.scrollWheelZoom.disable();
  }, [map]);

  return null;
}
