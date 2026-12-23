"use strict";

const setMeta = {
  swaps: {
    title: "Set 1 · Pre-entry swaps",
    subtitle: "Same JAS farthest-point base · compare swaps",
    sides: { control: "JAS farthest-point (no swaps)", treatment: "JAS base + CP-SAT swaps" },
    delta: "JAS − CP-SAT swaps",
  },
  assignment: {
    title: "Set 2 · Zone-fill assignment",
    subtitle: "No swaps · compare initial assignment",
    sides: { control: "JAS farthest-point (no swaps)", treatment: "CP-SAT assignment (no swaps)" },
    delta: "JAS − CP-SAT assign",
  },
};
const groupOf = item => item?.group === "assignment" ? "assignment" : "swaps";
const sidesFor = item => setMeta[groupOf(item)].sides;
let sides = setMeta.swaps.sides;
const accents = { control: "#88c6ff", treatment: "#6ce3cb" };
// Monitor's DEFAULT_HEATMAP_COLOR, expressed in seconds instead of delay / 30.
const delayStops = [0, "green", 5, "#ADFF2F", 10, "#FFFF00", 15, "#FFB300", 20, "#FF8000", 30, "red"];
const outcomes = {
  assigned: "Assigned", kept: "Kept", pinned: "Pinned", applied: "Applied",
  rejected: "Rejected", failed: "Failed", fallback: "Fallback", control: "Control", skipped: "Skipped",
};
const finite = Number.isFinite;
const stamp = item => item.sim_time_s;
const ordered = items => items.filter(item => finite(stamp(item))).sort((a, b) => stamp(a) - stamp(b));
const number = value => finite(value) ? String(+value.toFixed(3)) : "—";
const seconds = value => finite(value) ? `${number(value)} s` : "—";
const rowId = id => id.replace(/S\d+$/i, "");
const slotLabel = id => id?.match(/S\d+$/i)?.[0] || id || "—";
const label = decision => outcomes[decision.event] || decision.event;
const unique = values => [...new Set(values)];

function lastIndexAt(items, time, field = "sim_time_s") {
  let lo = 0, hi = items.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (items[mid][field] <= time) lo = mid + 1;
    else hi = mid;
  }
  return lo - 1;
}

function snapshot(branch, time) {
  const at = Math.min(time, branch.end);
  const frame = branch.frames[lastIndexAt(branch.frames, at, "t")];
  const index = lastIndexAt(branch.decisions, at);
  const latest = branch.decisions[index];
  let first = index;
  while (first > 0 && stamp(branch.decisions[first - 1]) === stamp(latest)) first--;
  const tick = latest ? branch.decisions.slice(first, index + 1) : [];
  // Same-time checks are ordered. Only the last snapshot owns slots, never a proposal.
  const assignments = latest?.assignments ?? {};
  const proposals = tick.filter(d => d.event !== "applied").flatMap(d => d.swaps ?? [])
    .filter(s => assignments[s.vehicle_id] !== s.to_slot_id);
  const forecast = latest?.forecast ?? [];
  return { at, frame, index, latest, tick, assignments, proposals, forecast };
}

function issuesFor(scene) {
  const issues = [...scene.issues];
  const labels = sidesFor(scene);
  const keys = [];
  for (const [key, name] of Object.entries(labels)) {
    const branch = scene[key];
    if (!finite(branch.finish_s) || !branch.jobs.length || branch.jobs.some(job =>
      !finite(job.cycle_time_s) || !finite(job.dropoff_wait_s))) issues.push(`${name}: incomplete jobs`);
    if (branch.decisions.some(d => d.event === "fallback")) issues.push(`${name}: fallback recorded`);
    keys.push(branch.jobs.map(j => JSON.stringify([j.vehicle_id, j.job_id])).sort());
  }
  if (JSON.stringify(keys[0]) !== JSON.stringify(keys[1])) issues.push("Target jobs differ between runs");
  return unique(issues);
}

function actionText(d) {
  if (d.swaps?.length) {
    const moves = d.swaps.map(s => `${s.vehicle_id} · ${slotLabel(s.from_slot_id)} → ${slotLabel(s.to_slot_id)}`);
    return (d.event === "applied" ? "" : "Proposed only: ") + moves.join(" / ");
  }
  return [d.vehicle, d.selected_slot].filter(Boolean).join(" → ");
}

function eventText(e) {
  if (e.blocker) return `${e.vehicle} stopped behind ${e.blocker}${e.servicing ? " (servicing)" : ""}`;
  return [e.event.replaceAll("_", " "), e.vehicle, e.lane, e.slot,
    finite(e.duration_s) ? `for ${seconds(e.duration_s)}` : null].filter(Boolean).join(" · ");
}

// Some SFS packet replays don't include blocked_lanes. Only draw explicitly
// recorded closures, never infer a physical block from a delay or a hold.
function blockedLanes(frame, events, at) {
  if (Array.isArray(frame?.blocked_lanes)) return frame.blocked_lanes;
  const blocked = new Set();
  for (const e of events) {
    if (stamp(e) > at) break;
    if (!e.lane) continue;
    if (/^(clear|lane_clear|clear_lane|roadblock_removed|unblock_lane|lane_reopened)$/.test(e.event)) {
      blocked.delete(e.lane);
    } else if (/^(block|lane_block|block_lane|roadblock|roadblock_added|lane_closure|lane_blocked)$/.test(e.event)
        && (!finite(e.duration_s) || at < stamp(e) + e.duration_s)) {
      blocked.add(e.lane);
    }
  }
  return [...blocked];
}

function timeline(scene, start, end) {
  const checks = Object.keys(sides).flatMap(key => scene[key].decisions);
  const times = unique(checks.map(stamp)).filter(t => t >= start && t <= end).sort((a, b) => a - b);
  const moments = [{ time: start, text: "Start" }];
  const stops = [];
  const add = (time, text, pause = false) => {
    if (!finite(time) || time < start || time > end) return;
    moments.push({ time, text });
    if (pause) stops.push(time);
  };
  const decisions = scene.treatment.decisions;
  add(decisions.find(d => d.event === "assigned")?.sim_time_s, "Assignment");
  const incidents = scene.events.filter(e => stamp(e) > 0);
  incidents.forEach((e, i) => add(stamp(e), e.blocker ? `${e.vehicle} behind ${e.blocker}` :
    e.event?.replaceAll("_", " ") || `Event ${i + 1}`, i === 0 || i === incidents.length - 1));
  const material = decisions.find(d => ["applied", "rejected", "failed", "fallback"].includes(d.event));
  const after = decisions.find(d => stamp(d) >= (incidents[0]?.sim_time_s ?? start) &&
    ["pinned", "kept", "skipped"].includes(d.event));
  if (after && (!material || stamp(after) < stamp(material))) add(stamp(after), "Policy check", !material);
  if (material) add(stamp(material), "Decision", true);
  const service = Object.keys(sides).flatMap(key => scene[key].jobs.map(j => j.dropoff_service_start_s)).filter(finite);
  add(Math.min(...service), "Service");
  return { times, moments: moments.sort((a, b) => a.time - b.time), stops: stops.sort((a, b) => a - b) };
}

function yardGeometry(graph) {
  const { lon0, lat0, mpln, mpl } = graph.proj;
  const project = ([x, y]) => [x / mpln + lon0, y / mpl + lat0];
  const nodes = new Map((graph.nodes || []).map(n => [n.id, [n.x, n.y]]));
  const lanes = new Map();
  for (const edge of graph.edges) {
    const points = edge.c?.length >= 2 ? edge.c : [nodes.get(edge.s), nodes.get(edge.t)];
    if (points.every(Boolean)) lanes.set(edge.n.toUpperCase(), {
      points, geometry: { type: "LineString", coordinates: points.map(project) },
    });
  }
  const slots = new Map();
  const polygons = new Map((graph.slot_polygons || []).map(p => [p.id.toUpperCase(), p]));
  for (const [key, slot] of Object.entries(graph.slots || {})) {
    const id = key.toUpperCase();
    const [lon, lat] = finite(slot.x) && finite(slot.y) ? project([slot.x, slot.y]) : [slot.lon, slot.lat];
    const geometry = ReplayState.slotGeometry({ lon, lat }, polygons.get(id), graph.proj);
    const ring = geometry.coordinates[0].slice(0, -1);
    const center = [0, 1].map(i => ring.reduce((sum, p) => sum + p[i], 0) / ring.length);
    slots.set(id, { geometry, center });
  }
  function position(v) {
    if (finite(v.lon) && finite(v.lat)) return [v.lon, v.lat];
    const points = lanes.get(v.lane?.toUpperCase())?.points;
    if (!points || !finite(v.offset)) return null;
    let remaining = Math.max(0, v.offset);
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1], dx = points[i][0] - x, dy = points[i][1] - y;
      const length = Math.hypot(dx, dy);
      if (length && remaining <= length) return project([x + dx * remaining / length, y + dy * remaining / length]);
      remaining -= length;
    }
    return project(points.at(-1));
  }
  return { slots, lanes, position };
}

const $ = id => document.getElementById(id);
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}
const feature = (geometry, properties = {}) => ({ type: "Feature", geometry, properties });
const collection = features => ({ type: "FeatureCollection", features });
const emptyReroutes = new Map();
let allScenes = [], activeGroup = "swaps";
let scene, worlds = [], track, start, end, time, issues, request, playing = false, animation;
let selected = "", syncing = false;
let horizons = [], tourIndex = 0, tourTimer;
let sharedYardPromise = null;
const sceneCache = new Map();

function horizonMode() {
  return $("horizon").value === "tour" ? String(horizons[tourIndex]) : $("horizon").value;
}

function changeHorizon() {
  clearInterval(tourTimer);
  tourIndex = 0;
  const tour = $("horizon").value === "tour";
  const refresh = () => {
    $("tour-horizon").textContent = tour ? seconds(horizons[tourIndex]) : "";
    for (const w of worlds) renderBranch(w, true);
  };
  refresh();
  if (tour) tourTimer = setInterval(() => {
    if (document.hidden || $("stage").hidden || document.querySelector("dialog[open], .forecast-popup")) return;
    tourIndex = (tourIndex + 1) % horizons.length;
    refresh();
  }, 4000);
}

function syncCamera(source) {
  if (syncing) return;
  syncing = true;
  try {
    for (const { map } of worlds) {
      if (map && map !== source) map.jumpTo({
        center: source.getCenter(), zoom: source.getZoom(),
        bearing: source.getBearing(), pitch: source.getPitch(),
      });
    }
  } finally {
    syncing = false;
  }
}

function fit(rowOnly = false) {
  const map = worlds.find(w => w.map)?.map;
  if (!map) return;
  const bounds = new maplibregl.LngLatBounds();
  for (const w of worlds) {
    if (!w.yard) continue;
    for (const id of scene.slots) {
      const slot = w.yard.slots.get(id.toUpperCase());
      if (slot) for (const p of slot.geometry.coordinates[0]) bounds.extend(p);
    }
    if (!rowOnly) {
      for (const { point } of w.positions) bounds.extend(point);
      if (!w.positions.length) {
        const first = w.branch.frames.find(frame => frame.vehicles.length);
        for (const vehicle of first?.vehicles || []) {
          const position = w.yard.position(vehicle);
          if (position) bounds.extend(position);
        }
      }
    }
  }
  if (!bounds.isEmpty()) map.fitBounds(bounds, { duration: 0, padding: 44, maxZoom: 20 });
}

function initMap(w) {
  const map = w.map = new maplibregl.Map({
    container: w.find("map"), attributionControl: false, keyboard: false,
    dragRotate: false, pitchWithRotate: false, touchPitch: false,
    style: { version: 8, sources: {}, layers: [
      { id: "ground", type: "background", paint: { "background-color": "#0a1b29" } },
    ] },
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
  map.on("move", () => { syncCamera(map); placeMarkers(w); });
  map.on("resize", () => placeMarkers(w));
  map.once("load", () => {
    const source = (id, features = []) => map.addSource(id, { type: "geojson", data: collection(features) });
    const layer = (id, source, type, paint) => map.addLayer({ id, source, type, paint });
    const line = (id, source, color, width, extra) => layer(id, source, "line", {
      "line-color": color, "line-width": width, ...extra,
    });
    source("lanes", [...w.yard.lanes.values()].map(l => feature(l.geometry)));
    source("slots", [...w.yard.slots.values()].map(s => feature(s.geometry)));
    line("road", "lanes", "#213848", ["interpolate", ["linear"], ["zoom"], 13, 2, 18, 8]);
    line("center", "lanes", "#456073", 1);
    line("outline", "slots", "#678598", 1, { "line-opacity": 0.48 });
    for (const id of ["delay", "blocked", "targets", "links", "proposal"]) source(id);
    line("predicted", "delay", ["interpolate", ["linear"], ["get", "delay"], ...delayStops], 8);
    const popup = w.popup = new maplibregl.Popup({
      className: "forecast-popup", closeButton: false, closeOnClick: false, offset: 12,
    });
    map.on("mousemove", "predicted", e => {
      const { edge, horizon } = e.features[0].properties;
      const panel = el("div");
      panel.append(el("strong", edge));
      for (const cell of w.state.latest?.forecast || []) {
        if (cell.edge_id !== edge) continue;
        const row = el("div", null, "popup-sample");
        row.classList.toggle("active", cell.horizon_s === horizon);
        row.append(el("span", seconds(cell.horizon_s)), el("b", `+${seconds(cell.delay_s)}`));
        panel.append(row);
      }
      popup.setLngLat(e.lngLat).setDOMContent(panel).addTo(map);
    });
    map.on("mouseleave", "predicted", () => popup.remove());
    map.on("remove", () => popup.remove());
    line("closure", "blocked", "#b32843", 9);
    line("hatch", "blocked", "#ff9ca7", 8, { "line-dasharray": [0.35, 0.45] });
    line("destinations", "links", w.accent, ["case", ["get", "focus"], 2.5, 1.25], {
      "line-opacity": ["get", "opacity"],
    });
    layer("fill", "targets", "fill", { "fill-color": w.accent, "fill-opacity": ["get", "opacity"] });
    line("border", "targets", w.accent, 2);
    line("unconfirmed", "proposal", "#ffd095", 3, { "line-dasharray": [1, 1] });
    w.ready = true;
    updateMap(w);
  });
}

function markerOffsets(points, width) {
  const occupied = [];
  return points.map(({ x, y }, index) => {
    // Keep the measured point and the along-row order fixed, even when zoomed out.
    const crowded = points.some((p, i) => i !== index && Math.abs(x - p.x) < 32 && Math.abs(y - p.y) < 32);
    const candidates = crowded ? [] : [0];
    for (let i = 1; i <= points.length; i++) candidates.push(i * 36, -i * 36);
    const offset = candidates.find(dx => x + dx >= 15 && x + dx <= width - 15 &&
      !occupied.some(p => Math.abs(x + dx - p.x) < 32 && Math.abs(y - p.y) < 32)) ?? 0;
    occupied.push({ x: x + offset, y });
    return offset;
  });
}

function placeMarkers(w) {
  const container = w.find("markers");
  const visible = [];
  for (const { marker, point, dot } of w.positions) {
    const { x, y } = w.map.project(point);
    marker.hidden = dot.hidden = x < 0 || x > container.clientWidth || y < 0 || y > container.clientHeight;
    if (marker.hidden) continue;
    visible.push({ marker, dot, x, y });
  }
  const offsets = markerOffsets(visible, container.clientWidth);
  visible.forEach(({ marker, dot, x, y }, i) => {
    const dx = offsets[i];
    dot.hidden = !dx;
    dot.style.left = `${x}px`;
    marker.style.left = `${x + dx}px`;
    marker.style.top = dot.style.top = `${y}px`;
    dot.style.setProperty("--stem", `${Math.max(0, Math.abs(dx) - 14)}px`);
    dot.classList.toggle("offset-left", dx < 0);
  });
}

function updateMap(w) {
  if (!w.ready) return;
  const { blocked, assignments, proposals, forecast } = w.state;
  const data = (id, features) => w.map.getSource(id).setData(collection(features));
  const lane = id => w.yard.lanes.get(id?.toUpperCase())?.geometry;
  const slot = id => w.yard.slots.get(id?.toUpperCase());
  const targets = [], links = [], proposed = [];
  for (const id of scene.slots) {
    const target = slot(id);
    if (!target) continue;
    const owners = ownersOf(assignments, id);
    targets.push(feature(target.geometry, { opacity: owners.includes(selected) ? 0.95 : owners.length ? 0.65 : 0.1 }));
  }
  for (const { id, point } of w.positions) {
    const target = slot(assignments[id]);
    if (target) links.push(feature({ type: "LineString", coordinates: [point, target.center] },
      { focus: selected === id, opacity: selected && selected !== id ? 0.15 : 0.85 }));
  }
  for (const move of proposals) {
    const target = slot(move.to_slot_id);
    if (target) proposed.push(feature(target.geometry));
  }
  data("targets", targets);
  data("links", links);
  data("proposal", proposed);
  data("blocked", blocked.map(lane).filter(Boolean).map(g => feature(g)));
  data("delay", w.find("forecast").checked ? forecast.filter(f => lane(f.edge_id))
    .map(f => feature(lane(f.edge_id), { delay: f.delay_s, horizon: f.horizon_s, edge: f.edge_id })) : []);
  placeMarkers(w);
}

function ownersOf(assignments, slot) {
  return Object.keys(assignments).filter(id => assignments[id]?.toUpperCase() === slot.toUpperCase());
}

function renderSlots(w) {
  const { assignments, proposals } = w.state;
  const strip = w.find("slots");
  strip.replaceChildren();
  for (const row of unique(scene.slots.map(rowId))) {
    const lane = el("div", null, "lane");
    lane.append(el("span", `${row} →`, "row-label"));
    for (const id of scene.slots.filter(s => rowId(s) === row)) {
      const owners = ownersOf(assignments, id);
      const moves = proposals.filter(s => s.to_slot_id === id);
      const cell = el(owners.length ? "button" : "div", null, "slot");
      cell.append(el("span", slotLabel(id)), el("strong", owners.join(", ") || "–"));
      cell.title = `${id} · ${owners.join(", ") || "No assignment"}`;
      if (moves.length) {
        cell.classList.add("proposed");
        cell.title += ` · Proposed only: ${moves.map(s => s.vehicle_id).join(", ")}`;
      }
      if (owners.length) {
        cell.classList.toggle("selected", owners.includes(selected));
        cell.onclick = () => highlight(owners[0] === selected ? "" : owners[0]);
      }
      lane.append(cell);
    }
    strip.append(lane);
  }
}

function renderVehicles(w) {
  const { frame, at } = w.state;
  const container = w.find("markers");
  container.replaceChildren();
  w.positions = [];
  w.find("vehicle-note").textContent = "";
  for (const v of frame?.vehicles || []) {
    const state = ReplayState.vehicleState(v, w.manifest.source, emptyReroutes, at);
    const detail = [v.id, ReplayState.serviceDetail(v, frame) || state,
      finite(v.speed) ? `${number(v.speed)} m/s` : null, v.lane].filter(Boolean).join(" · ");
    if (v.id === selected) w.find("vehicle-note").textContent = detail;
    const point = w.yard?.position(v);
    if (!point || !w.map) continue;
    const marker = el("button", v.id, "marker");
    marker.title = detail;
    marker.setAttribute("aria-label", detail);
    marker.classList.toggle("selected", selected === v.id);
    const dot = el("span", null, "vehicle-point");
    for (const item of [marker, dot]) item.style.setProperty("--state", ReplayState.colors[state]);
    marker.onclick = () => highlight(v.id === selected ? "" : v.id);
    container.append(marker, dot);
    w.positions.push({ id: v.id, marker, dot, point });
  }
  if (w.map && !w.ready) placeMarkers(w);
}

function heatmap(decision, selectedId, mode) {
  const cells = decision?.forecast || [];
  if (!cells.length) return { cells: [], note: "No forecast sample" };
  if (mode === "all") {
    const peaks = new Map();
    for (const cell of cells) {
      if (!peaks.has(cell.edge_id) || peaks.get(cell.edge_id).delay_s < cell.delay_s) peaks.set(cell.edge_id, cell);
    }
    return { cells: [...peaks.values()], note: `Peak per lane · all horizons · model at ${seconds(decision.forecast_time_s)}` };
  }
  const id = selectedId || decision.swaps?.[0]?.vehicle_id || decision.vehicle || decision.vehicles[0]?.vehicle_id;
  const truck = decision.vehicles.find(v => v.vehicle_id === id);
  const auto = mode === "auto" && decision.horizons[id];
  const fallbackHorizon = auto ? Object.values(auto)[0] : null;
  const horizon = auto ? null : mode === "auto" ? Math.min(...cells.map(f => f.horizon_s)) : Number(mode);
  const targetHorizon = row => {
    if (!auto) return horizon;
    if (auto[row] != null) return auto[row];
    const avail = unique(cells.filter(f => f.row === row).map(f => f.horizon_s));
    if (!avail.length) return fallbackHorizon;
    return avail.reduce((a, b) => Math.abs(b - fallbackHorizon) < Math.abs(a - fallbackHorizon) ? b : a);
  };
  const shown = cells.filter(f => f.horizon_s === targetHorizon(f.row));
  const details = [];
  for (const row of unique(shown.map(f => f.row))) {
    const peak = shown.filter(f => f.row === row).reduce((a,b) => a.delay_s >= b.delay_s ? a : b);
    const used = auto ? truck.row_predicted_delay_s[row] : null;
    const applied = finite(used) ? ` → ${id} input ${seconds(used)}${used === 0 && peak.delay_s >= 0.005 ? " (self excluded)" : ""}` : "";
    details.push(`${row} · ${seconds(peak.horizon_s)} peak +${seconds(peak.delay_s)}${applied}`);
  }
  const source = auto ? "CP-SAT" : mode === "auto" ? "No active ETA · preview" : "Preview";
  return { cells: shown, note: `${source} · model at ${seconds(decision.forecast_time_s)}\n${details.join("\n")}` };
}

function renderDecision(w) {
  const { latest, tick, frame, blocked } = w.state;
  const verdict = w.find("verdict");
  verdict.textContent = latest ? tick.map(label).join(" · ") : "Awaiting decision";
  verdict.dataset.event = tick.find(d => d.swaps?.length)?.event || latest?.event || "";
  w.find("action").textContent = tick.map(actionText).filter(Boolean).join(" / ");
  w.find("reason").textContent = latest
    ? `${seconds(stamp(latest))} · ${tick.map(d => d.reason).filter(Boolean).join(" / ") || "No reason recorded"}`
    : "No dispatch check recorded yet.";
  const notes = [];
  if (w.error || w.mapError) notes.push(w.error || w.mapError);
  if (!frame) notes.push("No frame at this time");
  if (blocked.length) notes.push(`Blocked: ${blocked.join(", ")}`);
  if (w.find("forecast").checked) notes.push(w.state.heatNote);
  w.find("map-note").textContent = notes.join("  /  ");
}

function renderBranch(w, force = false) {
  const previous = w.state;
  const state = w.state = snapshot(w.branch, time);
  const changed = force || !previous || previous.index !== state.index;
  if (changed) {
    w.popup?.remove();
    const heat = heatmap(state.latest, selected, horizonMode());
    state.forecast = heat.cells;
    state.heatNote = heat.note;
  } else {
    state.forecast = previous.forecast;
    state.heatNote = previous.heatNote;
  }
  state.blocked = blockedLanes(state.frame, scene.events, state.at);
  if (changed || previous.frame !== state.frame || previous.blocked.join("|") !== state.blocked.join("|")) {
    renderVehicles(w);
    renderDecision(w);
    if (changed) renderSlots(w);
    updateMap(w);
  }
  const done = state.at >= w.branch.end;
  w.find("phase").textContent = done
    ? `${finite(w.branch.finish_s) ? "Complete" : "Ended"} · ${seconds(state.at)}`
    : `Frame ${seconds(state.frame?.t)}`;
}

function highlight(id) {
  selected = id;
  $("vehicle").value = selected;
  for (const w of worlds) renderBranch(w, true);
}

function table(headers, rows) {
  const wrap = el("div", null, "table-wrap"), grid = el("table");
  const head = grid.createTHead().insertRow(), body = grid.createTBody();
  for (const title of headers) head.append(el("th", title));
  for (const values of rows) {
    const row = body.insertRow();
    for (const value of values) row.append(el("td", value ?? "—"));
  }
  wrap.append(grid);
  return wrap;
}

function renderDetail() {
  const w = worlds.find(w => w.key === $("side").value);
  const d = w.branch.decisions[$("history").value];
  const body = $("detail");
  body.replaceChildren();
  if (!d) {
    body.append(el("p", "No decision at or before this time."));
    return;
  }
  const tag = el("span", label(d), "badge");
  tag.dataset.event = d.event;
  const title = el("h3", null, "line");
  title.append(tag, document.createTextNode(actionText(d)));
  const owners = Object.entries(d.assignments).map(([id, slot]) => `${id} → ${slot}`);
  body.append(title, el("p", d.reason || "No reason recorded", "reason"),
    el("p", `Actual assignments: ${owners.join(" · ") || "none"}`),
    el("p", `Solver: ${d.solver_status || "—"} · ${number(d.solve_ms)} ms · Forecast age at solve: ${seconds(stamp(d) - d.forecast_time_s)}`));
  body.append(el("h3", "Expected plan wait saved"),
    el("strong", seconds(d.expected_wait_saved_s)),
    el("p", "Estimate for this snapshot only. Not measured savings or a running total."));
  for (const s of d.swaps || []) {
    body.append(el("h3", `${d.event === "applied" ? "Applied" : "Proposal only"} · ${s.vehicle_id} · ${s.from_slot_id} → ${s.to_slot_id}`),
      table(["ETA saved", "Detour", "Penalty", "Wait before", "Wait after"], [[s.eta_saved_s,
        s.detour_s, s.penalty_applied_s, s.expected_wait_before_s, s.expected_wait_after_s].map(seconds)]));
  }
  body.append(el("h3", "Arrival estimates by row"));
  const inputs = [], lanes = [];
  for (const v of d.vehicles || []) {
    const free = v.row_free_flow_eta_s || {}, delay = v.row_predicted_delay_s || {}, scenarios = v.row_eta_scenarios || {};
    const rows = unique([...Object.keys(free), ...Object.keys(delay), ...Object.keys(scenarios)]);
    for (const id of rows) {
      inputs.push([v.vehicle_id, v.current_slot_id, id, seconds(free[id]), seconds(d.horizons[v.vehicle_id][id]), seconds(delay[id]),
        finite(free[id]) && finite(delay[id]) ? seconds(free[id] + delay[id]) : "—",
        scenarios[id]?.map(seconds).join(", ") || "—"]);
    }
    if (v.bottleneck_lanes?.length) lanes.push(`${v.vehicle_id}: ${v.bottleneck_lanes.map(l =>
      typeof l === "string" ? l : JSON.stringify(l)).join(", ")}`);
  }
  if (inputs.length) {
    body.append(table(["Vehicle", "Slot", "Row", "Free flow", "Horizon", "Delay", "Flow + delay", "ETA scenarios"], inputs));
    for (const row of unique(inputs.map(input => input[2]))) {
      const vehicles = d.vehicles.filter(v => finite(v.row_free_flow_eta_s?.[row]));
      if (vehicles.length < 2 || !vehicles.every(v => finite(v.row_predicted_delay_s?.[row]))) continue;
      const order = adjusted => {
        const bins = new Map();
        for (const v of vehicles) {
          const eta = v.row_free_flow_eta_s[row] + (adjusted ? v.row_predicted_delay_s[row] : 0);
          if (!bins.has(eta)) bins.set(eta, []);
          bins.get(eta).push(v.vehicle_id);
        }
        return [...bins].sort(([a], [b]) => a - b).map(([, ids]) => ids.join(" = ")).join(" › ");
      };
      body.append(el("p", `${row} · Free flow: ${order(false)} · With listed delays: ${order(true)}`));
    }
  } else body.append(el("p", "No row estimates recorded."));
  if (lanes.length) body.append(el("h3", "Bottleneck inputs"), el("p", lanes.join(" / ")));
  body.append(el("h3", "Lane forecast"));
  const heat = heatmap(d, selected, horizonMode());
  body.append(el("p", heat.note));
  if (heat.cells.length) body.append(table(["Edge", "Delay", "Horizon", "P ≥15s", "P ≥30s"],
    heat.cells.sort((a,b) => b.delay_s - a.delay_s).map(f => [f.edge_id, seconds(f.delay_s), seconds(f.horizon_s),
      number(f.probabilities?.["15"]), number(f.probabilities?.["30"])])));
  const raw = el("details");
  raw.append(el("summary", "Raw decision"), el("pre", JSON.stringify(d, null, 2)));
  body.append(raw);
}

function inspect(key) {
  pause();
  const w = worlds.find(world => world.key === key);
  $("side").value = key;
  const history = $("history");
  history.replaceChildren();
  let previous, group;
  for (let i = w.state.index; i >= 0; i--) {
    const d = w.branch.decisions[i];
    const text = [label(d), actionText(d), d.reason].filter(Boolean).join(" · ");
    if (previous !== text) {
      group = el("optgroup");
      group.label = text;
      history.append(group);
      previous = text;
    }
    group.append(new Option(`${seconds(stamp(d))} · ${text}`, i));
  }
  history.disabled = w.state.index < 0;
  history.value = w.state.index;
  renderDetail();
  if (!$("drawer").open) $("drawer").showModal();
}

function savings(value, unit = "s") {
  if (!finite(value) || issues.length) return "Withheld";
  if (value === 0) return "No change";
  return `${number(Math.abs(value))} ${unit} ${value > 0 ? "saved" : "longer"}`;
}

function swapRows(current) {
  const rows = [];
  for (const d of ordered(current?.treatment?.decisions || [])) {
    if (d.event !== "applied") continue;
    for (const s of d.swaps || []) {
      rows.push({
        time_s: stamp(d),
        vehicle_id: s.vehicle_id,
        from_slot: s.from_slot_id,
        to_slot: s.to_slot_id,
        expected_wait_saved_s: d.expected_wait_saved_s,
      });
    }
  }
  return rows;
}

function assignmentRows(current) {
  const pairs = new Map();
  for (const key of ["control", "treatment"]) {
    for (const job of current?.[key]?.jobs || []) {
      const id = JSON.stringify([job.vehicle_id, job.job_id]);
      if (!pairs.has(id)) pairs.set(id, {});
      pairs.get(id)[key] = job;
    }
  }
  return [...pairs.values()].map(({ control: c, treatment: t }) => {
    const control_slot = c?.final_dropoff ?? c?.initial_dropoff ?? "—";
    const treatment_slot = t?.final_dropoff ?? t?.initial_dropoff ?? "—";
    return {
      vehicle_id: (c || t).vehicle_id,
      control_slot,
      treatment_slot,
      changed: control_slot !== treatment_slot,
      control_wait_s: c?.dropoff_wait_s,
      treatment_wait_s: t?.dropoff_wait_s,
      wait_saved_s: finite(c?.dropoff_wait_s) && finite(t?.dropoff_wait_s)
        ? c.dropoff_wait_s - t.dropoff_wait_s : null,
      cycle_saved_s: finite(c?.cycle_time_s) && finite(t?.cycle_time_s)
        ? c.cycle_time_s - t.cycle_time_s : null,
    };
  }).sort((a, b) => a.vehicle_id.localeCompare(b.vehicle_id));
}

function signedDelta(value) {
  if (!finite(value) || issues.length) return "—";
  if (Math.abs(value) < 0.05) return "0 s";
  return `${value > 0 ? "+" : "−"}${number(Math.abs(value))} s`;
}

function renderOutcomes() {
  const box = $("outcomes");
  const isAssign = groupOf(scene) === "assignment";
  const a = scene.control;
  const pct = !issues.length && a.wait_s > 0 && finite(scene.wait_saved_s)
    ? ` (${number(100 * scene.wait_saved_s / a.wait_s)}%)` : "";
  const head = el("div", null, "line outcomes-head");
  const headline = `Wait saved: ${signedDelta(scene.wait_saved_s)}${pct} · Finish saved: ${signedDelta(scene.finish_saved_s)}`;
  head.append(el("h2", isAssign ? "Assignment difference" : "Swap summary"), el("span", headline, "outcomes-meta"));
  box.replaceChildren(head);
  const assign = assignmentRows(scene);
  if (isAssign) {
    box.append(table(
      ["Vehicle", sides.control, sides.treatment, "Changed", "Wait (JAS → CP-SAT)", "Wait saved", "Cycle saved"],
      assign.map(r => [
        r.vehicle_id,
        r.control_slot,
        r.treatment_slot,
        r.changed ? "Yes" : "Same",
        `${seconds(r.control_wait_s)} → ${seconds(r.treatment_wait_s)}`,
        signedDelta(r.wait_saved_s),
        signedDelta(r.cycle_saved_s),
      ]),
    ));
  } else {
    const swaps = swapRows(scene);
    if (swaps.length) {
      const wrap = el("div", null, "table-wrap"), grid = el("table");
      const thRow = grid.createTHead().insertRow(), body = grid.createTBody();
      for (const title of ["Time", "Vehicle", "Move", "Expected plan wait saved"]) thRow.append(el("th", title));
      for (const s of swaps) {
        const row = body.insertRow();
        row.dataset.time = s.time_s;
        const jump = el("button", seconds(s.time_s), "swap-jump");
        jump.title = `Jump to ${seconds(s.time_s)}`;
        jump.onclick = () => seek(s.time_s);
        const timeCell = row.insertCell();
        timeCell.append(jump);
        row.append(
          el("td", s.vehicle_id),
          el("td", `${s.from_slot} → ${s.to_slot}`),
          el("td", seconds(s.expected_wait_saved_s)),
        );
      }
      wrap.append(grid);
      box.append(wrap);
    } else {
      box.append(el("p", "No swaps applied in this scenario."));
    }
    box.append(table(
      ["Vehicle", "Base JAS slot", "Final slot", "Wait (JAS → swaps)", "Wait saved", "Cycle saved"],
      assign.map(r => [
        r.vehicle_id,
        r.control_slot,
        r.treatment_slot,
        `${seconds(r.control_wait_s)} → ${seconds(r.treatment_wait_s)}`,
        signedDelta(r.wait_saved_s),
        signedDelta(r.cycle_saved_s),
      ]),
    ));
  }
  box.hidden = false;
  syncOutcomeHighlight();
}

function syncOutcomeHighlight() {
  for (const row of $("outcomes").querySelectorAll("tr[data-time]")) {
    row.classList.toggle("reached", Number(row.dataset.time) <= time);
  }
}

function renderResults() {
  const a = scene.control, b = scene.treatment, box = $("results");
  const meta = setMeta[groupOf(scene)];
  const percent = !issues.length && a.wait_s > 0 && finite(scene.wait_saved_s)
    ? ` (${number(100 * scene.wait_saved_s / a.wait_s)}%)` : "";
  const count = branch => `${branch.jobs.filter(j => finite(j.cycle_time_s)).length} / ${branch.jobs.length}`;
  box.replaceChildren(el("h2", "Measured simulation results"),
    table(["Target jobs", sides.control, sides.treatment, meta.delta], [
      ["Completed", count(a), count(b), "—"],
      ["Drop-off wait", seconds(a.wait_s), seconds(b.wait_s), savings(scene.wait_saved_s, "vehicle-s") + percent],
      ["Fleet finish", seconds(a.finish_s), seconds(b.finish_s), savings(scene.finish_saved_s)],
    ]));
  const pairs = new Map();
  for (const key of Object.keys(sides)) {
    for (const job of scene[key].jobs) {
      const id = JSON.stringify([job.vehicle_id, job.job_id]);
      if (!pairs.has(id)) pairs.set(id, {});
      pairs.get(id)[key] = job;
    }
  }
  const route = job => job ? `${job.initial_dropoff ?? "—"} → ${job.final_dropoff ?? "—"}` : "—";
  box.append(table(["Vehicle", "Original → final · control", "Wait", "Cycle", "Original → final · CP-SAT", "Wait", "Cycle", "Wait difference"],
    [...pairs.values()].map(({ control: c, treatment: t }) => [
      (c || t).vehicle_id, route(c), seconds(c?.dropoff_wait_s), seconds(c?.cycle_time_s),
      route(t), seconds(t?.dropoff_wait_s), seconds(t?.cycle_time_s),
      issues.length || !finite(c?.dropoff_wait_s) || !finite(t?.dropoff_wait_s) ? "—" : seconds(c.dropoff_wait_s - t.dropoff_wait_s),
    ])));
  box.append(el("p", issues.length ? "Comparison withheld. Branch values are shown for diagnosis only."
    : "Wait includes upstream stops: non-servicing drop-off time below 0.25 m/s. Fleet finish is the last target completion. Differences measure the whole policy, not a single proposal."));
}

function setupTimeline() {
  track = timeline(scene, start, end);
  $("time").min = start;
  $("time").max = end;
  $("end").textContent = seconds(end);
  $("moments").replaceChildren();
  $("ticks").replaceChildren();
  for (const { time, text } of track.moments) {
    const button = el("button", text);
    button.title = seconds(time);
    button.onclick = () => seek(time);
    $("moments").append(button);
    const tick = el("i");
    tick.style.left = `${100 * (time - start) / (end - start || 1)}%`;
    $("ticks").append(tick);
  }
}

function render(value) {
  time = Math.max(start, Math.min(value, end));
  for (const w of worlds) renderBranch(w);
  $("clock").textContent = `${time.toFixed(1)} s`;
  $("time").value = time;
  $("time").setAttribute("aria-valuetext", seconds(time));
  $("prev").disabled = !track.times.length || track.times[0] >= time;
  $("next").disabled = !track.times.length || track.times.at(-1) <= time;
  const current = track.moments.findLastIndex(m => m.time <= time);
  Array.from($("moments").children).forEach((button, i) => button.classList.toggle("current", i === current && time < end));
  const incident = scene.events[lastIndexAt(scene.events, time)];
  $("incident").textContent = incident ? `${seconds(stamp(incident))} · ${eventText(incident)}` : "";
  $("resultJump").classList.toggle("current", time >= end);
  $("summary").textContent = time < end ? "Measured wait · pending completion"
    : `Measured wait · ${savings(scene.wait_saved_s, "vehicle-s")}`;
  if (time >= end && $("results").hidden) renderResults();
  if (!$("outcomes").hidden) syncOutcomeHighlight();
  if (issues.length) $("warning").textContent = time >= end
    ? `Comparison withheld · ${issues.join(" / ")}`
    : "Comparison withheld · See Results for validation issues.";
  $("results").hidden = time < end;
  if (time < end) $("results").replaceChildren();
}

function shareUrl(includeFull = false) {
  const params = new URLSearchParams({ scene: scene.name, t: time });
  if (includeFull) params.set("full", "1");
  return `${location.origin}${location.pathname}?${params}`;
}

function updateLink() {
  const params = new URLSearchParams(location.search);
  params.set("scene", scene.name);
  params.set("t", time);
  history.replaceState(null, "", `${location.pathname}?${params}`);
  const openFull = $("openFull");
  if (openFull) openFull.href = shareUrl(true);
}

function pause() {
  playing = false;
  cancelAnimationFrame(animation);
  $("play").textContent = time >= end ? "↻ Replay" : "▶ Play";
  if (!$("stage").hidden && scene) updateLink();
}

function seek(value) {
  render(value);
  pause();
}

function step(direction) {
  const target = direction === 1 ? track.times.find(t => t > time) : track.times.findLast(t => t < time);
  if (finite(target)) seek(target);
}

function play() {
  if (playing) return pause();
  if (time >= end) render(start);
  playing = true;
  $("play").textContent = "Ⅱ Pause";
  let previous = performance.now();
  function tick(now) {
    const next = time + Math.min(250, Math.max(0, now - previous)) / 1000 * Number($("speed").value);
    previous = now;
    const stop = $("autoPause").checked && track.stops.find(t => t > time && t <= next);
    if (finite(stop)) return seek(stop);
    if (next >= end) return seek(end);
    render(next);
    animation = requestAnimationFrame(tick);
  }
  animation = requestAnimationFrame(tick);
}

async function loadJson(path, signal) {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error(`${path.split("?")[0]} · HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).json();
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

function loadYard() {
  if (!sharedYardPromise) {
    sharedYardPromise = loadJson("data/graph.json.gz").then(yardGeometry);
  }
  return sharedYardPromise;
}

function unpackScene(raw) {
  const rows = raw.rows || [];
  const edges = raw.edges || [];
  const tables = raw.forecasts || [];
  const expanded = new Array(tables.length);
  const expand = index => {
    if (index == null) return [];
    if (!expanded[index]) {
      expanded[index] = tables[index].map(([ri, ei, horizon_s, delay_s, p15, p30]) => ({
        row: rows[ri],
        edge_id: edges[ei],
        horizon_s,
        delay_s,
        probabilities: { "15": p15, "30": p30 },
      }));
    }
    return expanded[index];
  };
  const unpackBranch = b => ({
    ...b,
    decisions: ordered(b.decisions.map(d => ({
      ...d,
      forecast: expand(d.f),
    }))),
  });
  return {
    ...raw,
    events: ordered(raw.events || []),
    control: unpackBranch(raw.control),
    treatment: unpackBranch(raw.treatment),
  };
}

async function loadSceneData(meta) {
  if (!sceneCache.has(meta.name)) {
    const raw = await loadJson(meta.file);
    sceneCache.set(meta.name, unpackScene(raw));
  }
  return sceneCache.get(meta.name);
}

function mountBranch(w) {
  const root = $("branch").content.firstElementChild.cloneNode(true);
  root.style.setProperty("--accent", w.accent);
  root.querySelector("h2").textContent = sides[w.key];
  w.find = name => root.querySelector(`.${name}`);
  w.find("map").setAttribute("aria-label", `${sides[w.key]} map`);
  w.find("forecast").onchange = () => { w.popup?.remove(); renderDecision(w); updateMap(w); };
  w.find("inspect").onclick = () => inspect(w.key);
  $("pair").append(root);
  if (w.yard) {
    try {
      initMap(w);
    } catch (error) {
      w.mapError = `Map unavailable: ${error.message}`;
    }
  }
}

function renderPlaylist(group) {
  activeGroup = group;
  for (const button of $("sets").children) {
    button.setAttribute("aria-current", String(button.dataset.group === group));
  }
  const items = allScenes.filter(item => groupOf(item) === group);
  $("playlist").replaceChildren();
  items.forEach((item, i) => {
    const button = el("button");
    button.dataset.scene = item.name;
    button.append(el("span", String(i + 1).padStart(2, "0")), el("strong", item.title));
    button.onclick = () => openScene(item);
    $("playlist").append(button);
  });
  return items;
}

async function openScene(meta, value) {
  pause();
  clearInterval(tourTimer);
  request?.abort();
  request = new AbortController();
  const { signal } = request;
  for (const w of worlds) w.map?.remove();
  worlds = [];
  sides = sidesFor(meta);
  $("side").replaceChildren(
    new Option(sides.control, "control"),
    new Option(sides.treatment, "treatment"),
  );
  const group = groupOf(meta);
  if (activeGroup !== group || !$("playlist").children.length) renderPlaylist(group);
  $("pair").replaceChildren();
  $("share").disabled = true;
  $("stage").hidden = true;
  $("status").hidden = false;
  $("status").textContent = `Loading ${meta.title}…`;
  for (const button of $("playlist").children) {
    button.setAttribute("aria-current", String(button.dataset.scene === meta.name));
  }
  try {
    const [yard, current] = await Promise.all([loadYard(), loadSceneData(meta)]);
    if (signal.aborted) return;
    worlds = Object.keys(sides).map(key => {
      const data = current[key];
      const frames = data.frames || [];
      const decisions = data.decisions || [];
      const last = Math.max(frames.at(-1)?.t ?? 0, decisions.at(-1)?.sim_time_s ?? 0);
      return {
        key,
        accent: accents[key],
        positions: [],
        manifest: data.manifest || {},
        yard,
        error: frames.length ? "" : "No recorded frames",
        branch: { ...data, frames, decisions, end: finite(data.finish_s) ? data.finish_s : last },
      };
    });
    scene = { ...current };
    for (const w of worlds) scene[w.key] = w.branch;
    const starts = worlds.flatMap(w => [w.branch.frames[0]?.t, w.branch.decisions[0]?.sim_time_s]);
    starts.push(scene.events[0]?.sim_time_s);
    start = starts.some(finite) ? Math.min(...starts.filter(finite)) : 0;
    end = Math.max(start, ...worlds.map(w => w.branch.end));
    $("title").textContent = scene.title;
    $("description").textContent = scene.description;
    $("checkpoint").textContent = scene.checkpoint;
    $("inspiration").textContent = scene.inspiration;
    $("source").open = false;
    $("results").hidden = true;
    $("status").hidden = true;
    $("stage").hidden = false;
    selected = "";
    const ids = new Set();
    for (const w of worlds) {
      for (const job of w.branch.jobs) ids.add(job.vehicle_id);
      for (const frame of w.branch.frames) for (const v of frame.vehicles) ids.add(v.id);
      mountBranch(w);
    }
    $("vehicle").replaceChildren(new Option("All vehicles", ""), ...[...ids].sort().map(id => new Option(id, id)));
    const mode = $("horizon").value;
    horizons = unique(scene.treatment.decisions.find(d => d.forecast?.length)?.forecast.map(f => f.horizon_s) || []);
    $("horizon").replaceChildren(new Option("CP-SAT input", "auto"),
      ...(horizons.length ? [new Option("Auto · cycle all", "tour"), new Option("Peak · all horizons", "all")] : []),
      ...horizons.map(h => new Option(seconds(h), h)));
    if ([...$("horizon").options].some(o => o.value === mode)) $("horizon").value = mode;
    tourIndex = 0;
    issues = issuesFor(scene);
    for (const w of worlds) if (w.error) issues.push(`${sides[w.key]}: ${w.error}`);
    $("quality").textContent = issues.length ? "Degraded pair" : "Paired simulation";
    $("quality").classList.toggle("degraded", !!issues.length);
    $("warning").hidden = !issues.length;
    setupTimeline();
    renderOutcomes();
    const assignment = scene.treatment.decisions.find(d => d.event === "assigned")?.sim_time_s;
    const firstJob = Math.min(...scene.control.jobs.map(job => job.assigned_s).filter(finite));
    seek(finite(value) ? value : finite(assignment) ? assignment : finite(firstJob) ? firstJob : start);
    changeHorizon();
    fit();
    $("share").disabled = false;
  } catch (error) {
    if (signal.aborted) return;
    $("stage").hidden = true;
    $("status").hidden = false;
    $("status").textContent = `Could not open this pair: ${error.message}. Select a scenario to retry.`;
  }
}

function controls() {
  $("horizon").onchange = changeHorizon;
  const stops = [];
  for (let i = 0; i < delayStops.length; i += 2) stops.push(`${delayStops[i + 1]} ${delayStops[i] / 30 * 100}%`);
  document.querySelector(".heat").style.background = `linear-gradient(to right, ${stops.join(", ")})`;
  $("vehicle").onchange = () => highlight($("vehicle").value);
  $("fit").onclick = () => fit();
  $("row").onclick = () => fit(true);
  $("time").oninput = () => {
    if (playing) pause();
    render(Number($("time").value));
    $("play").textContent = time >= end ? "↻ Replay" : "▶ Play";
  };
  $("time").onchange = updateLink;
  $("prev").onclick = () => step(-1);
  $("next").onclick = () => step(1);
  $("rewind").onclick = () => { seek(time - 10); play(); };
  $("play").onclick = play;
  $("resultJump").onclick = () => { seek(end); $("results").scrollIntoView({ block: "nearest" }); };
  $("side").onchange = () => inspect($("side").value);
  $("history").onchange = renderDetail;
  $("help").onclick = () => { pause(); $("shortcuts").showModal(); };
  $("fullscreen").hidden = !document.fullscreenEnabled;
  $("fullscreen").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  $("share").onclick = async () => {
    updateLink();
    const url = shareUrl(false);
    try {
      await navigator.clipboard.writeText(url);
      $("share").textContent = "Copied";
      setTimeout(() => { $("share").textContent = "Copy link"; }, 1500);
    } catch {
      window.prompt("Copy this scene and time", url);
    }
  };
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  document.addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || $("stage").hidden || document.querySelector("dialog[open]") ||
        e.target.matches("input, select, textarea") || (e.key === " " && e.target.matches("button, summary"))) return;
    const actions = {
      " ": play, arrowleft: () => seek(time - 10), arrowright: () => seek(time + 10),
      "[": () => step(-1), "]": () => step(1), home: () => seek(start), end: () => seek(end),
      i: () => inspect("treatment"), f: () => $("fullscreen").click(), "?": () => $("help").click(),
    };
    const action = actions[e.key.toLowerCase()];
    if (action) { e.preventDefault(); action(); }
  });
}

async function boot() {
  controls();
  try {
    allScenes = await loadJson("data/scenes.json");
    if (!allScenes.length) {
      $("status").textContent = "No paired simulations are available in this library.";
      return;
    }
    const groups = unique(allScenes.map(groupOf));
    $("sets").hidden = groups.length < 2;
    for (const key of ["swaps", "assignment"]) {
      if (!groups.includes(key)) continue;
      const meta = setMeta[key];
      const button = el("button");
      button.dataset.group = key;
      button.append(el("strong", meta.title), el("span", meta.subtitle));
      button.onclick = () => {
        const items = renderPlaylist(key);
        if (items.length) openScene(items[0]);
      };
      $("sets").append(button);
    }
    const params = new URLSearchParams(location.search);
    const initial = allScenes.find(item => item.name === params.get("scene")) || allScenes[0];
    renderPlaylist(groupOf(initial));
    await openScene(initial, params.has("t") ? Number(params.get("t")) : null);
  } catch (error) {
    $("status").textContent = `Could not load scenarios: ${error.message}. Refresh to retry.`;
  }
}

boot();
