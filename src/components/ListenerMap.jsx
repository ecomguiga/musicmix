import React from "react";
import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const LISTENER_LOCATIONS = [
  { name: "São Paulo", coords: [-23.55, -46.63] },
  { name: "Rio de Janeiro", coords: [-22.91, -43.17] },
  { name: "Brasília", coords: [-15.79, -47.88] },
  { name: "Salvador", coords: [-12.97, -38.5] },
  { name: "Recife", coords: [-8.05, -34.9] },
  { name: "Porto Alegre", coords: [-30.03, -51.23] },
  { name: "Fortaleza", coords: [-3.72, -38.54] },
  { name: "Manaus", coords: [-3.12, -60.02] },
  { name: "Belo Horizonte", coords: [-19.92, -43.94] },
  { name: "Curitiba", coords: [-25.43, -49.27] },
  { name: "Lisboa", coords: [38.72, -9.13] },
  { name: "Nova York", coords: [40.71, -74.0] },
  { name: "Londres", coords: [51.5, -0.12] },
  { name: "Tóquio", coords: [35.68, 139.69] },
  { name: "Madri", coords: [40.42, -3.7] },
  { name: "Paris", coords: [48.85, 2.35] },
];

export default function ListenerMap({ listenerCount = 0 }) {
  const hasListeners = listenerCount > 0;
  const activeCount = Math.max(1, Math.min(LISTENER_LOCATIONS.length, listenerCount || 0));

  return (
    <div className="h-[320px] w-full overflow-hidden rounded-xl border border-white/10">
      <MapContainer
        center={[-5, -30]}
        zoom={2}
        minZoom={2}
        scrollWheelZoom={false}
        zoomControl={false}
        style={{ height: "100%", width: "100%", background: "#0a0a0f" }}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; CARTO'
        />
        {LISTENER_LOCATIONS.map((loc, i) => {
          const active = hasListeners && i < activeCount;
          return (
            <CircleMarker
              key={loc.name}
              center={loc.coords}
              radius={active ? 10 : 5}
              pathOptions={{
                color: active ? "#00d4ff" : "#334155",
                fillColor: active ? "#00d4ff" : "#334155",
                fillOpacity: active ? 0.7 : 0.2,
                weight: 2,
              }}
            >
              <Tooltip direction="top" offset={[0, -8]} opacity={1}>
                {loc.name}
              </Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}