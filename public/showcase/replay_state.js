"use strict";

const ReplayState = (() => {
  const colors = {
    moving: "#4ea8ff", waiting: "#ff9f43", idle: "#ffffff",
    servicing: "#39d98a", rerouting: "#ffde59", stopped: "#ff6b6b",
    selected: "#bd75ff", unknown: "#a4aab2",
  };
  const rerouteHighlightSeconds = 1;

  function slotGeometry(slot, polygon, projection) {
    if (!projection || !Number.isFinite(projection.lon0) || !Number.isFinite(projection.lat0) ||
        !Number.isFinite(projection.mpln) || projection.mpln <= 0 ||
        !Number.isFinite(projection.mpl) || projection.mpl <= 0) {
      throw new Error("Replay graph has an invalid map projection");
    }
    let ring = polygon?.ring;
    if (!Array.isArray(ring) || ring.length < 4 ||
        !ring.every((point) => Array.isArray(point) && point.length >= 2 &&
          Number.isFinite(point[0]) && Number.isFinite(point[1]))) {
      if (!Number.isFinite(slot?.lon) || !Number.isFinite(slot?.lat)) {
        throw new Error("Replay slot has no valid polygon or coordinates");
      }
      const x = (slot.lon - projection.lon0) * projection.mpln;
      const y = (slot.lat - projection.lat0) * projection.mpl;
      ring = [[x - 6, y - 1.5], [x + 6, y - 1.5], [x + 6, y + 1.5], [x - 6, y + 1.5]];
    }
    const coordinates = ring.map(([x, y]) => [
      x / projection.mpln + projection.lon0,
      y / projection.mpl + projection.lat0,
    ]);
    const first = coordinates[0], last = coordinates[coordinates.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) coordinates.push([...first]);
    return { type: "Polygon", coordinates: [coordinates] };
  }

  function rerouteTimes(events) {
    const times = new Map();
    for (const event of events) {
      if (event.event !== "reroute" || !event.vehicle ||
          !["rerouted", "not_rerouted"].includes(event.outcome) ||
          !Number.isFinite(event.sim_time_s)) continue;
      if (!times.has(event.vehicle)) times.set(event.vehicle, []);
      times.get(event.vehicle).push(event.sim_time_s);
    }
    for (const entries of times.values()) entries.sort((a, b) => a - b);
    return times;
  }

  function hasRecentReroute(times, vehicleId, time) {
    const entries = times.get(vehicleId) || [];
    let low = 0, high = entries.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (entries[mid] <= time) low = mid + 1;
      else high = mid;
    }
    return low > 0 && time - entries[low - 1] < rerouteHighlightSeconds;
  }

  function vehicleState(vehicle, source, times, time) {
    if (hasRecentReroute(times, vehicle.id, time)) return "rerouting";
    if (["STOPPED", "PAUSED"].includes(vehicle.agent_state)) return "stopped";
    if (typeof vehicle.mission_state === "string" &&
        /(?:^|-->\s*)(?:Servicing|Pre[-_\s]?Coupling|Coupling|Post[-_\s]?Coupling|Pre[-_\s]?Parking|Parking|Post[-_\s]?Parking|Uncoupling|Exit[-_\s]?From[-_\s]?Slot|Ground[-_\s]?Handler|Reversing|Docking)\s*$/i.test(vehicle.mission_state)) return "servicing";
    const speedKnown = source === "historical_lane_projection" || vehicle.speed_kind === "effective";
    if (speedKnown && Number.isFinite(vehicle.speed) && vehicle.speed >= 0.05) return "moving";
    if (!speedKnown || !Number.isFinite(vehicle.speed)) return "unknown";
    if (Object.hasOwn(vehicle, "job")) {
      if (vehicle.job === null) return "idle";
      if (vehicle.job && typeof vehicle.mission_state === "string") return "waiting";
    }
    return "unknown";
  }

  function serviceDetail(vehicle, frame) {
    const phase = vehicle.mission_state?.split("-->").pop().trim().replace(/[-_ ]/g, "").toLowerCase();
    if (phase === "groundhandler" && frame.ground_handlers?.length) {
      const handler = frame.ground_handlers.find(h => h.vehicle_id === vehicle.id);
      if (handler?.state === "working") {
        const operation = vehicle.job?.job_type === "DropOff" ? "Decoupling" : "Coupling";
        return `${operation} · ${handler.handler_id}`;
      }
      return handler?.state === "walking"
        ? `Waiting for ${handler.handler_id} · ${Math.ceil(handler.eta_s)} s walk`
        : "Waiting for handler";
    }
    return {
      preparking: "Preparing to park", parking: "Parking", precoupling: "Preparing for pickup",
      coupling: "Coupling manoeuvre", exitfromslot: "Exiting slot", uncoupling: "Decoupling",
      groundhandler: "Ground handler",
    }[phase] || null;
  }

  const handlerColors = { idle: "#cbd5e1", walking: "#22d3ee", waiting: "#fbbf24", working: "#f472b6" };

  function handlerFeatures(frame, project, showPaths) {
    const features = [];
    for (const h of frame.ground_handlers ?? []) {
      if (!Number.isFinite(h?.x) || !Number.isFinite(h.y)) continue;
      const coordinates = project([h.x, h.y]);
      const color = handlerColors[h.state] ?? colors.unknown;
      const lines = [`${h.handler_id} · ${h.state}`];
      if (h.vehicle_id != null) lines.push(`Vehicle: ${h.vehicle_id}`);
      if (h.edge_id != null) lines.push(`Target edge: ${h.edge_id}`);
      if (h.state === "walking") {
        if (Number.isFinite(h.distance_m)) lines.push(`${h.distance_m.toFixed(1)} m remaining`);
        if (Number.isFinite(h.eta_s)) lines.push(`ETA: ${h.eta_s.toFixed(1)} s`);
        if (showPaths && h.path?.length) {
          features.push({
            type: "Feature", properties: { color },
            geometry: { type: "LineString", coordinates: [coordinates, ...h.path.map(project)] },
          });
        }
      }
      features.push({
        type: "Feature", properties: { color, id: h.handler_id, tooltip: lines.join("\n") },
        geometry: { type: "Point", coordinates },
      });
    }
    return features;
  }

  return { colors, rerouteHighlightSeconds, rerouteTimes, hasRecentReroute, vehicleState, slotGeometry,
    handlerColors, handlerFeatures, serviceDetail };
})();

if (typeof module !== "undefined") module.exports = ReplayState;
