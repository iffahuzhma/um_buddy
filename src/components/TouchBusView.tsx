import { useEffect, useMemo, useState } from 'react';
import { Bell, BellOff, Bus, Leaf, Users } from 'lucide-react';
import { BUS_ROUTES, BUS_STOPS, type BusRoute, type BusStop } from '../data/umData';

interface TouchBusViewProps {
  subscribedStopIds: string[];
  onToggleStopAlert: (stop: BusStop) => void;
}

function getStopById(id: string): BusStop {
  return BUS_STOPS.find((s) => s.id === id) || BUS_STOPS[0];
}

function interpolateRoute(stopIds: string[], progress: number): { x: number; y: number } {
  const pts = stopIds.map(getStopById);
  const segCount = pts.length - 1;
  if (segCount <= 0) return { x: pts[0].x, y: pts[0].y };
  const clamped = ((progress % 1) + 1) % 1;
  const scaled = clamped * segCount;
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const a = pts[idx];
  const b = pts[Math.min(idx + 1, pts.length - 1)];
  return {
    x: a.x + (b.x - a.x) * frac,
    y: a.y + (b.y - a.y) * frac,
  };
}

function estimateEtaMinutes(
  route: BusRoute,
  stopId: string,
  busProgress: number
): number | null {
  const loopStops = route.stopIds.slice(0, -1);
  const stopIdx = loopStops.indexOf(stopId);
  if (stopIdx === -1) return null;
  const stopProgress = stopIdx / loopStops.length;
  let diff = stopProgress - busProgress;
  if (diff < 0) diff += 1;
  const mins = Math.round(diff * route.frequencyMin * 1.9);
  return mins === 0 ? 1 : mins;
}

export function TouchBusView({ subscribedStopIds, onToggleStopAlert }: TouchBusViewProps) {
  const [selectedRouteId, setSelectedRouteId] = useState<'A' | 'B' | 'C' | 'E'>('A');
  const [selectedStopId, setSelectedStopId] = useState<string>('kk12');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const selectedRoute = useMemo(
    () => BUS_ROUTES.find((r) => r.id === selectedRouteId) || BUS_ROUTES[0],
    [selectedRouteId]
  );

  const selectedStop = getStopById(selectedStopId);
  const uniqueStopsForRoute = useMemo(
    () => selectedRoute.stopIds.slice(0, -1).map(getStopById),
    [selectedRoute]
  );

  const liveBuses = useMemo(
    () =>
      BUS_ROUTES.map((route) => ({
        route,
        buses: route.activeBuses.map((bus) => {
          const progress = (bus.progress + tick * bus.speed) % 1;
          const pos = interpolateRoute(route.stopIds, progress);
          return { ...bus, progress, pos };
        }),
      })),
    [tick]
  );

  const arrivalsAtStop = useMemo(() => {
    return liveBuses
      .flatMap(({ route, buses }) =>
        buses.map((bus) => {
          const eta = estimateEtaMinutes(route, selectedStopId, bus.progress);
          return eta !== null ? { route, bus, eta } : null;
        })
      )
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => a.eta - b.eta);
  }, [liveBuses, selectedStopId]);

  const routePathD = (route: BusRoute) => {
    const pts = route.stopIds.map(getStopById);
    return pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x * 8} ${p.y * 4.6}`)
      .join(' ');
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#64748B]">Campus Life · UM Touch</p>
          <h1 className="text-2xl font-semibold text-[#0F172A] mt-1">Live campus shuttle tracker</h1>
          <p className="text-sm text-[#475569] mt-1">
            Real-time bus locations, passenger load estimates, and stop arrival alerts across Universiti Malaya.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#475569] bg-white border border-[#E4E7EC] px-3.5 py-2 rounded-lg self-start md:self-auto">
          <Leaf className="w-3.5 h-3.5 text-emerald-700" />
          <span>3 of 4 routes run electric shuttles</span>
        </div>
      </div>

      {/* Route selector tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {BUS_ROUTES.map((route) => {
          const active = route.id === selectedRouteId;
          return (
            <button
              key={route.id}
              type="button"
              onClick={() => {
                setSelectedRouteId(route.id);
                if (!route.stopIds.includes(selectedStopId)) {
                  setSelectedStopId(route.stopIds[0]);
                }
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#12284C] border-[#12284C] text-white'
                  : 'bg-white border-[#E4E7EC] text-[#334155] hover:border-[#12284C]/40'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/50"
                style={{ backgroundColor: active ? '#FFFFFF' : route.color }}
              />
              <span>Route {route.id}</span>
            </button>
          );
        })}
      </div>

      {/* Main split: Interactive Campus Map + Stop & Arrival Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Live SVG Campus Map */}
        <div className="lg:col-span-8 bg-white border border-[#E4E7EC] rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">{selectedRoute.name}</h2>
              <p className="text-xs text-[#64748B] mt-0.5">{selectedRoute.description}</p>
            </div>
            <p className="text-xs text-[#64748B] tabular-nums">
              Every {selectedRoute.frequencyMin} min · {selectedRoute.operatingHours}
            </p>
          </div>

          <div className="relative rounded-xl overflow-hidden border border-[#E4E7EC] bg-[#F2F5F0]">
            <svg
              viewBox="0 0 800 460"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Universiti Malaya campus shuttle map showing live bus positions"
            >
              {/* Soft campus terrain & greenery shapes */}
              <rect x="0" y="0" width="800" height="460" fill="#F2F5F0" />
              <ellipse cx="320" cy="210" rx="160" ry="95" fill="#E6EDE3" />
              <ellipse cx="640" cy="180" rx="120" ry="85" fill="#E6EDE3" />
              <ellipse cx="160" cy="360" rx="110" ry="60" fill="#E6EDE3" />
              <path d="M 380 280 Q 430 250 470 295 Q 455 340 395 335 Z" fill="#D5E6F2" />
              <text x="412" y="308" fontSize="10" fill="#5A7D9A" fontFamily="DM Sans, sans-serif">
                Varsity Lake
              </text>

              {/* Soft grid campus road skeleton */}
              <path
                d="M 80 120 L 720 120 M 140 240 L 680 240 M 140 368 L 700 368 M 368 60 L 368 410 M 610 100 L 610 390"
                stroke="#E2E6E0"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
              />

              {/* Non-selected routes faint */}
              {BUS_ROUTES.filter((r) => r.id !== selectedRouteId).map((r) => (
                <path
                  key={r.id}
                  d={routePathD(r)}
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="3"
                  strokeDasharray="6 6"
                  strokeLinejoin="round"
                />
              ))}

              {/* Selected route bold */}
              <path
                d={routePathD(selectedRoute)}
                fill="none"
                stroke={selectedRoute.color}
                strokeWidth="5"
                strokeLinejoin="round"
                strokeLinecap="round"
                opacity="0.9"
              />

              {/* Stops */}
              {BUS_STOPS.map((stop) => {
                const onRoute = selectedRoute.stopIds.includes(stop.id);
                const isSelected = stop.id === selectedStopId;
                const cx = stop.x * 8;
                const cy = stop.y * 4.6;
                return (
                  <g
                    key={stop.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedStopId(stop.id)}
                  >
                    {isSelected && (
                      <circle cx={cx} cy={cy} r="14" fill={selectedRoute.color} opacity="0.16" />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 7.5 : onRoute ? 6 : 4.5}
                      fill={isSelected ? selectedRoute.color : onRoute ? '#FFFFFF' : '#F8FAFC'}
                      stroke={onRoute ? selectedRoute.color : '#94A3B8'}
                      strokeWidth={isSelected ? 2.5 : 2}
                    />
                    <rect
                      x={cx - 38}
                      y={cy + 11}
                      width="76"
                      height="18"
                      rx="5"
                      fill="#FFFFFF"
                      opacity="0.92"
                    />
                    <text
                      x={cx}
                      y={cy + 23.5}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight={isSelected ? '700' : '500'}
                      fill={isSelected ? '#0F172A' : '#334155'}
                      fontFamily="DM Sans, sans-serif"
                    >
                      {stop.shortName}
                    </text>
                  </g>
                );
              })}

              {/* Animated live buses */}
              {liveBuses.map(({ route, buses }) => {
                const isSelectedRoute = route.id === selectedRouteId;
                return buses.map((bus) => {
                  const bx = bus.pos.x * 8;
                  const by = bus.pos.y * 4.6;
                  return (
                    <g
                      key={bus.id}
                      style={{
                        transform: `translate(${bx}px, ${by}px)`,
                        transition: 'transform 950ms linear',
                      }}
                      opacity={isSelectedRoute ? 1 : 0.4}
                    >
                      <circle cx="0" cy="0" r={isSelectedRoute ? 13 : 9} fill={route.color} stroke="#FFFFFF" strokeWidth="2.5" />
                      <text
                        x="0"
                        y="3.5"
                        textAnchor="middle"
                        fontSize={isSelectedRoute ? '10' : '8'}
                        fontWeight="700"
                        fill="#FFFFFF"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {route.id}
                      </text>
                    </g>
                  );
                });
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B]">
            <span>Click any stop on the map to inspect incoming ETAs and toggle alerts.</span>
            <span className="tabular-nums">
              Crowd estimate: <strong className="text-[#0F172A]">{selectedRoute.crowdLevel}</strong> ·{' '}
              {selectedRoute.electricFleet ? 'Electric fleet' : 'Standard fleet'}
            </span>
          </div>
        </div>

        {/* Right arrival panel */}
        <div className="lg:col-span-4 bg-white border border-[#E4E7EC] rounded-2xl p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#64748B]">Selected stop</p>
                <h2 className="text-lg font-semibold text-[#0F172A] mt-0.5 leading-snug">
                  {selectedStop.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onToggleStopAlert(selectedStop)}
                aria-label={
                  subscribedStopIds.includes(selectedStop.id)
                    ? 'Disable stop arrival alert'
                    : 'Enable stop arrival alert'
                }
                className={`w-10 h-10 flex items-center justify-center rounded-xl border transition-colors shrink-0 cursor-pointer ${
                  subscribedStopIds.includes(selectedStop.id)
                    ? 'bg-[#FBF6EA] border-[#DEC993] text-[#9A6F18]'
                    : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#475569] hover:border-[#12284C]/35'
                }`}
              >
                {subscribedStopIds.includes(selectedStop.id) ? (
                  <Bell className="w-4 h-4" />
                ) : (
                  <BellOff className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-medium text-[#64748B]">Incoming shuttles</p>
              {arrivalsAtStop.length === 0 ? (
                <p className="text-sm text-[#64748B] py-4">No active buses assigned to this stop right now.</p>
              ) : (
                <div className="divide-y divide-[#F1F5F9]">
                  {arrivalsAtStop.slice(0, 4).map(({ route, bus, eta }) => (
                    <div key={bus.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-mono text-xs font-bold shrink-0"
                          style={{ backgroundColor: route.color }}
                        >
                          {route.id}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#0F172A] truncate">
                            {bus.plate}
                          </p>
                          <p className="text-xs text-[#64748B] flex items-center gap-1 tabular-nums">
                            <Users className="w-3 h-3" />
                            <span>
                              {bus.passengers}/{bus.capacity} onboard
                            </span>
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-base font-semibold font-mono tabular-nums text-[#12284C]">
                          {eta} min
                        </p>
                        <p className="text-[11px] text-[#64748B]">ETA</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#F1F5F9] space-y-2.5">
              <p className="text-xs font-medium text-[#64748B]">Stops on Route {selectedRoute.id}</p>
              <div className="flex flex-wrap gap-1.5">
                {uniqueStopsForRoute.map((stop) => (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => setSelectedStopId(stop.id)}
                    className={`px-2.5 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                      stop.id === selectedStopId
                        ? 'bg-[#12284C] border-[#12284C] text-white'
                        : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#334155] hover:border-[#12284C]/35'
                    }`}
                  >
                    {stop.shortName}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#F1F5F9] flex items-center gap-2 text-xs text-[#64748B]">
            <Bus className="w-3.5 h-3.5 shrink-0" />
            <span>
              {subscribedStopIds.length > 0
                ? `Alerts active for ${subscribedStopIds.length} stop${subscribedStopIds.length > 1 ? 's' : ''}`
                : 'Tap the bell icon to get notified when a bus is 3 min away.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
