import React, { useState, useEffect, useRef, Component } from 'react';
import { CheckCircle, MapPin, Phone, X, Navigation, Locate, Compass, Zap, Maximize2, Minimize2, AlertTriangle } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { apiUrl } from '../config/runtime';

function isValidCoord(lat, lng) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function formatLocalTime(ts) {
  if (!ts) return 'Pending';
  try {
    return new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(new Date(ts));
  } catch {
    return 'Pending';
  }
}

class MapErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9', color: '#475569', padding: '1rem', textAlign: 'center' }}>
          <AlertTriangle size={28} color="#f59e0b" />
          <div style={{ fontWeight: '700', marginTop: '0.5rem' }}>Map temporarily unavailable</div>
          <div style={{ fontSize: '0.78rem' }}>Live ETA and order status timeline remain active below.</div>
        </div>
      );
    }
    return this.props.children;
  }
}

const STATUS_INDEX_MAP = {
  Confirmed: 0,
  Packing: 1,
  'Out for Delivery': 2,
  Arrived: 3,
  Delivered: 4,
};

export default function OrderTrackingModal({ isOpen, onClose, targetOrderId }) {
  const [orderId, setOrderId] = useState(targetOrderId || 'FM-849201');
  const [orderStatus, setOrderStatus] = useState('Confirmed');
  const [statusTimestamps, setStatusTimestamps] = useState({});
  const [eta, setEta] = useState(12);
  const [distanceRemaining, setDistanceRemaining] = useState(1.4);
  const [riderSpeed, setRiderSpeed] = useState(0);
  const [riderHeading, setRiderHeading] = useState(0);
  const [riderAccuracy, setRiderAccuracy] = useState(0);
  const [riderName, setRiderName] = useState('Assigned Pilot');
  const [riderPhone, setRiderPhone] = useState('');
  const [riderAddress, setRiderAddress] = useState('Powai, Mumbai');
  const [lastUpdateMs, setLastUpdateMs] = useState(Date.now());
  const [secondsAgo, setSecondsAgo] = useState(0);
  const [mapLayer, setMapLayer] = useState('street');
  const [isMapExpanded, setIsMapExpanded] = useState(false);
  const [followRider, setFollowRider] = useState(true);
  const [connectionState, setConnectionState] = useState('connecting');

  const [destinationCoords, setDestinationCoords] = useState([19.1176, 72.9060]);
  const [riderCoords, setRiderCoords] = useState([19.1290, 72.8940]);
  const [routeCoords, setRouteCoords] = useState([[19.1290, 72.8940], [19.1176, 72.9060]]);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const streetLayerRef = useRef(null);
  const satelliteLayerRef = useRef(null);
  const riderMarkerRef = useRef(null);
  const accuracyCircleRef = useRef(null);
  const routePolylineRef = useRef(null);
  const destinationMarkerRef = useRef(null);

  const DEV_SIMULATION = Boolean(import.meta.env?.DEV) && orderId === 'FM-849201';
  const stepProgressRef = useRef(0.25);

  useEffect(() => {
    if (targetOrderId) setOrderId(targetOrderId);
  }, [targetOrderId]);

  // Update "last updated Xs ago" ticker every second
  useEffect(() => {
    if (!isOpen) return;
    const t = setInterval(() => {
      setSecondsAgo(Math.max(0, Math.floor((Date.now() - lastUpdateMs) / 1000)));
    }, 1000);
    return () => clearInterval(t);
  }, [isOpen, lastUpdateMs]);

  // Realtime SSE subscription + 10s polling fallback
  useEffect(() => {
    if (!isOpen || !orderId || orderId === 'FM-849201') {
      if (!DEV_SIMULATION) setConnectionState('waiting');
      return;
    }

    let cancelled = false;
    let eventSource = null;
    let pollInterval = null;
    const token = localStorage.getItem('freshmart_token') || localStorage.getItem('freshmartToken') || '';

    const applyOrderPayload = (payload) => {
      if (!payload || cancelled) return;
      if (payload.status) {
        setOrderStatus(payload.status);
        if (payload.status === 'Delivered') setEta(0);
      }
      if (Number.isFinite(Number(payload.estimatedDeliveryMinutes)) && payload.status !== 'Delivered') {
        setEta(Number(payload.estimatedDeliveryMinutes));
      }
      if (payload.statusTimestamps) setStatusTimestamps(payload.statusTimestamps);
      if (payload.riderName) setRiderName(payload.riderName);
      if (payload.riderPhone) setRiderPhone(payload.riderPhone);
      if (payload.deliveryAddress) setRiderAddress(payload.deliveryAddress);

      if (payload.deliveryCoordinates && isValidCoord(Number(payload.deliveryCoordinates.lat), Number(payload.deliveryCoordinates.lng))) {
        setDestinationCoords([Number(payload.deliveryCoordinates.lat), Number(payload.deliveryCoordinates.lng)]);
      }

      const coords = payload.riderTelemetry || payload.riderCoordinates;
      if (coords && isValidCoord(Number(coords.lat), Number(coords.lng))) {
        setRiderCoords([Number(coords.lat), Number(coords.lng)]);
        setRiderSpeed(Math.round(Number(payload.riderTelemetry?.speed) || 0));
        setRiderHeading(Number(payload.riderTelemetry?.heading) || 0);
        setRiderAccuracy(Number(payload.riderTelemetry?.accuracy) || 0);
      }

      const ts = payload.riderTelemetry?.timestamp || payload.updatedAt;
      setLastUpdateMs(ts ? new Date(ts).getTime() : Date.now());
    };

    const fetchOnce = async () => {
      if (cancelled || document.hidden) return;
      try {
        const res = await fetch(apiUrl(`/api/orders/${encodeURIComponent(orderId)}`), {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.order) applyOrderPayload(data.order);
      } catch {}
    };

    const startPolling = () => {
      if (pollInterval || cancelled) return;
      setConnectionState('polling');
      fetchOnce();
      pollInterval = setInterval(fetchOnce, 10000);
    };

    fetchOnce();

    if (token && typeof EventSource !== 'undefined') {
      setConnectionState('connecting');
      eventSource = new EventSource(apiUrl(`/api/orders/${encodeURIComponent(orderId)}/stream?token=${encodeURIComponent(token)}`));
      eventSource.addEventListener('location', (evt) => {
        try {
          const data = JSON.parse(evt.data);
          setConnectionState('live');
          applyOrderPayload(data);
        } catch {}
      });
      eventSource.onerror = () => {
        setConnectionState('reconnecting');
        eventSource?.close();
        eventSource = null;
        startPolling();
      };
    } else {
      startPolling();
    }

    const onVisibility = () => {
      if (!document.hidden && pollInterval) fetchOnce();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      if (eventSource) eventSource.close();
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [isOpen, orderId, DEV_SIMULATION]);

  // Fetch road route polyline & consistent ETA every 15s
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    const fetchRoute = async () => {
      if (document.hidden) return;
      if (!isValidCoord(riderCoords[0], riderCoords[1]) || !isValidCoord(destinationCoords[0], destinationCoords[1])) return;
      try {
        const routeToken = localStorage.getItem('freshmart_token') || localStorage.getItem('freshmartToken') || '';
        const res = await fetch(
          apiUrl(`/api/route?fromLat=${riderCoords[0]}&fromLng=${riderCoords[1]}&toLat=${destinationCoords[0]}&toLng=${destinationCoords[1]}`),
          { headers: routeToken ? { Authorization: `Bearer ${routeToken}` } : {} }
        );
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled || !data?.success) return;
        if (Array.isArray(data.coordinates) && data.coordinates.length >= 2) {
          setRouteCoords(data.coordinates);
        }
        if (Number.isFinite(data.distanceKm)) {
          setDistanceRemaining(data.distanceKm);
        }
        if (Number.isFinite(data.durationMinutes)) {
          setEta(data.durationMinutes);
        }
      } catch {}
    };

    fetchRoute();
    const interval = setInterval(fetchRoute, 15000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isOpen, riderCoords[0], riderCoords[1], destinationCoords[0], destinationCoords[1]]);

  // Dev-only simulation fallback (strictly off in production)
  useEffect(() => {
    if (!isOpen || !DEV_SIMULATION) return;
    setOrderStatus('Out for Delivery');
    setConnectionState('live');
    const interval = setInterval(() => {
      stepProgressRef.current = Math.min(0.98, stepProgressRef.current + 0.02);
      const p = stepProgressRef.current;
      const start = [19.1290, 72.8940];
      const end = destinationCoords;
      const nextLat = start[0] + (end[0] - start[0]) * p;
      const nextLng = start[1] + (end[1] - start[1]) * p;
      setRiderCoords([nextLat, nextLng]);
      setRiderSpeed(26);
      setRiderHeading(135);
      setRiderAccuracy(12);
      setLastUpdateMs(Date.now());
    }, 3000);
    return () => clearInterval(interval);
  }, [isOpen, DEV_SIMULATION, destinationCoords]);

  // Initialize Leaflet Map once per modal open
  useEffect(() => {
    if (!isOpen) return;
    let resizeObserver = null;
    let invalidateTimer = null;

    const timer = setTimeout(() => {
      if (!mapContainerRef.current || mapInstanceRef.current) return;

      const center = isValidCoord(riderCoords[0], riderCoords[1]) ? riderCoords : [19.1290, 72.8940];
      const map = L.map(mapContainerRef.current, {
        center,
        zoom: 16,
        zoomControl: true,
        attributionControl: true
      });

      streetLayerRef.current = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      });

      satelliteLayerRef.current = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri'
      });

      streetLayerRef.current.addTo(map);
      mapInstanceRef.current = map;

      map.on('dragstart', () => setFollowRider(false));

      const destIcon = L.divIcon({
        className: 'custom-dest-pin',
        html: '<div style="background:#ef4444;color:white;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 4px 12px rgba(239,68,68,0.4);font-size:15px;">🏠</div>',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const riderIcon = L.divIcon({
        className: 'custom-rider-pin',
        html: `<div style="transform:rotate(${riderHeading}deg);background:#10b981;color:white;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 6px 16px rgba(16,185,129,0.5);font-size:16px;">🛵</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });

      destinationMarkerRef.current = L.marker(destinationCoords, { icon: destIcon })
        .addTo(map)
        .bindPopup('<b>Delivery Address</b>');

      routePolylineRef.current = L.polyline(routeCoords, {
        color: '#059669',
        weight: 5,
        opacity: 0.85,
        lineCap: 'round'
      }).addTo(map);

      accuracyCircleRef.current = L.circle(center, {
        radius: riderAccuracy || 15,
        color: '#10b981',
        fillColor: '#10b981',
        fillOpacity: 0.12,
        weight: 1
      }).addTo(map);

      riderMarkerRef.current = L.marker(center, { icon: riderIcon }).addTo(map);

      map.fitBounds(L.latLngBounds([center, destinationCoords]), { padding: [45, 45], maxZoom: 16 });
      invalidateTimer = setTimeout(() => map.invalidateSize(), 200);

      if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
        resizeObserver = new ResizeObserver(() => mapInstanceRef.current?.invalidateSize());
        resizeObserver.observe(mapContainerRef.current);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      if (invalidateTimer) clearTimeout(invalidateTimer);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [isOpen]);

  // Update markers, heading, accuracy circle, and route polyline smoothly without recreating map
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const showRider = orderStatus === 'Out for Delivery' || DEV_SIMULATION;
    if (riderMarkerRef.current) {
      riderMarkerRef.current.setOpacity(showRider ? 1 : 0);
      if (showRider && isValidCoord(riderCoords[0], riderCoords[1])) {
        riderMarkerRef.current.setLatLng(riderCoords);
        riderMarkerRef.current.setIcon(L.divIcon({
          className: 'custom-rider-pin',
          html: `<div style="transform:rotate(${riderHeading}deg);background:#10b981;color:white;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 6px 16px rgba(16,185,129,0.5);font-size:16px;">🛵</div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 18]
        }));
        if (followRider) {
          map.panTo(riderCoords, { animate: true, duration: 0.5 });
        }
      }
    }

    if (accuracyCircleRef.current && isValidCoord(riderCoords[0], riderCoords[1])) {
      accuracyCircleRef.current.setLatLng(riderCoords);
      accuracyCircleRef.current.setRadius(showRider && riderAccuracy > 0 ? riderAccuracy : 0);
    }

    if (destinationMarkerRef.current && isValidCoord(destinationCoords[0], destinationCoords[1])) {
      destinationMarkerRef.current.setLatLng(destinationCoords);
    }

    if (routePolylineRef.current && routeCoords.length >= 2) {
      routePolylineRef.current.setLatLngs(routeCoords);
    }
  }, [riderCoords, riderHeading, riderAccuracy, destinationCoords, routeCoords, orderStatus, followRider, DEV_SIMULATION]);

  // Invalidate map size when expanded/collapsed
  useEffect(() => {
    if (!isOpen || !mapInstanceRef.current) return;
    const t = setTimeout(() => mapInstanceRef.current?.invalidateSize(), 60);
    return () => clearTimeout(t);
  }, [isMapExpanded, isOpen]);

  // Clean up map instance on close
  useEffect(() => {
    if (!isOpen) {
      setIsMapExpanded(false);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const toggleLayer = () => {
    if (!mapInstanceRef.current || !streetLayerRef.current || !satelliteLayerRef.current) return;
    if (mapLayer === 'satellite') {
      mapInstanceRef.current.removeLayer(satelliteLayerRef.current);
      streetLayerRef.current.addTo(mapInstanceRef.current);
      setMapLayer('street');
    } else {
      mapInstanceRef.current.removeLayer(streetLayerRef.current);
      satelliteLayerRef.current.addTo(mapInstanceRef.current);
      setMapLayer('satellite');
    }
  };

  const focusRider = () => {
    setFollowRider(true);
    if (riderMarkerRef.current && mapInstanceRef.current) {
      mapInstanceRef.current.setView(riderMarkerRef.current.getLatLng(), 16, { animate: true });
    }
  };

  const fitRoute = () => {
    setFollowRider(false);
    if (mapInstanceRef.current && routePolylineRef.current) {
      mapInstanceRef.current.fitBounds(routePolylineRef.current.getBounds(), { padding: [45, 45] });
    }
  };

  const currentStep = STATUS_INDEX_MAP[orderStatus] ?? 0;
  const isArrived = orderStatus === 'Arrived' || (orderStatus === 'Out for Delivery' && distanceRemaining <= 0.05);
  const isReconnecting = connectionState === 'reconnecting' || (orderStatus === 'Out for Delivery' && secondsAgo > 30);

  const badgeText =
    orderStatus === 'Delivered'
      ? 'Delivered'
      : orderStatus === 'Cancelled'
      ? 'Cancelled'
      : isArrived
      ? 'Arrived'
      : isReconnecting
      ? 'Reconnecting…'
      : mapLayer === 'satellite'
      ? 'Live Satellite GPS'
      : 'Live GPS';

  const steps = orderStatus === 'Cancelled'
    ? [
        { label: 'Order Confirmed', time: formatLocalTime(statusTimestamps.confirmedAt), desc: 'Order received' },
        { label: 'Order Cancelled', time: formatLocalTime(statusTimestamps.cancelledAt), desc: 'Order was cancelled' }
      ]
    : [
        { label: 'Order Confirmed', time: formatLocalTime(statusTimestamps.confirmedAt), desc: 'Received at dark hub' },
        { label: 'Packed & Quality Checked', time: formatLocalTime(statusTimestamps.packedAt), desc: 'Items packed and sealed' },
        { label: 'Out for Delivery', time: formatLocalTime(statusTimestamps.outForDeliveryAt), desc: `${riderName} en route (${riderSpeed} km/h)` },
        { label: 'Arrived at Doorstep', time: formatLocalTime(statusTimestamps.arrivedAt), desc: 'Rider within 50 m of destination' },
        { label: 'Delivered', time: formatLocalTime(statusTimestamps.deliveredAt), desc: 'Order handed over safely' },
      ];

  return (
    <div className="tracking-modal-backdrop">
      <div className="tracking-modal-card">
        {/* Compact Header */}
        <div style={{ padding: '0.75rem 1.25rem', background: 'linear-gradient(135deg, #064e3b 0%, #059669 100%)', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7rem', letterSpacing: '0.04em', textTransform: 'uppercase', color: '#a7f3d0', fontWeight: '800' }}>
              <Zap size={12} fill="#34d399" color="#34d399" /> LIVE ORDER TRACKING
            </div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: '800', margin: '0.1rem 0 0 0' }}>Order #{orderId}</h2>
          </div>
          <button
            type="button"
            aria-label="Close tracking modal"
            onClick={onClose}
            style={{ background: 'rgba(255,255,255,0.18)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Single Consistent ETA & Status Ribbon */}
        <div style={{ padding: '0.55rem 1.25rem', background: '#ecfdf5', borderBottom: '1px solid #d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
              <Navigation size={17} />
            </div>
            <div>
              <div style={{ fontSize: '0.65rem', fontWeight: '700', color: '#047857' }}>
                {orderStatus === 'Delivered' ? 'DELIVERY COMPLETE' : isArrived ? 'RIDER ARRIVED' : 'ESTIMATED DELIVERY'}
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#064e3b', lineHeight: 1.1 }}>
                {orderStatus === 'Delivered'
                  ? 'Delivered'
                  : isArrived
                  ? 'Arriving now (< 50 m)'
                  : `${eta} mins (${distanceRemaining} km away)`}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: isReconnecting ? '#d97706' : orderStatus === 'Cancelled' ? '#dc2626' : '#10b981', color: 'white', padding: '0.25rem 0.65rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: '800' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#ffffff', display: 'inline-block' }} />
              {badgeText}
            </span>
          </div>
        </div>

        {/* Map Viewport wrapped in ErrorBoundary */}
        <div className={`tracking-map-box${isMapExpanded ? ' expanded' : ''}`}>
          <MapErrorBoundary>
            <div ref={mapContainerRef} style={{ height: '100%', width: '100%', zIndex: 1 }} />
          </MapErrorBoundary>

          {/* Top-Right Map Controls */}
          <div style={{ position: 'absolute', top: '10px', right: '10px', zIndex: 500, display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setIsMapExpanded((prev) => !prev)}
              style={{ background: 'rgba(15, 23, 42, 0.92)', color: 'white', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '8px', padding: '0.4rem 0.65rem', minHeight: '32px', fontSize: '0.72rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.3rem', cursor: 'pointer' }}
            >
              {isMapExpanded ? <Minimize2 size={13} color="#f87171" /> : <Maximize2 size={13} color="#a7f3d0" />}
              <span>{isMapExpanded ? 'Collapse' : 'Expand map'}</span>
            </button>

            <button
              type="button"
              onClick={toggleLayer}
              style={{ background: 'rgba(15, 23, 42, 0.88)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', padding: '0.4rem 0.65rem', minHeight: '32px', fontSize: '0.72rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.3rem', cursor: 'pointer' }}
            >
              <Compass size={13} color="#38bdf8" />
              <span>{mapLayer === 'satellite' ? 'Street View' : 'Satellite'}</span>
            </button>

            <button
              type="button"
              onClick={focusRider}
              style={{ background: followRider ? 'rgba(5, 150, 105, 0.95)' : 'rgba(15, 23, 42, 0.88)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', padding: '0.4rem 0.65rem', minHeight: '32px', fontSize: '0.72rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.3rem', cursor: 'pointer' }}
            >
              <Navigation size={13} color="#fff" />
              <span>{followRider ? 'Following' : 'Focus Rider'}</span>
            </button>

            <button
              type="button"
              onClick={fitRoute}
              style={{ background: 'rgba(15, 23, 42, 0.88)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', padding: '0.4rem 0.65rem', minHeight: '32px', fontSize: '0.72rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.3rem', cursor: 'pointer' }}
            >
              <Locate size={13} color="#fbbf24" />
              <span>Full Route</span>
            </button>
          </div>

          {/* Bottom-Left Compact Stats Card */}
          <div style={{ position: 'absolute', bottom: '10px', left: '10px', zIndex: 500, background: 'rgba(15, 23, 42, 0.88)', color: 'white', padding: '0.45rem 0.75rem', borderRadius: '10px', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '0.75rem', maxWidth: 'calc(100% - 20px)' }}>
            <span><strong style={{ color: '#34d399' }}>{riderSpeed} km/h</strong></span>
            {riderAccuracy > 0 && <span style={{ color: '#94a3b8' }}>±{Math.round(riderAccuracy)}m</span>}
            <span style={{ color: '#cbd5e1', whiteSpace: 'nowrap' }}>last updated {secondsAgo}s ago</span>
          </div>
        </div>

        {/* Location Address Strip */}
        <div style={{ padding: '0.45rem 1.25rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.75rem', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', minWidth: 0, flex: 1 }}>
            <MapPin size={14} color="#059669" style={{ flexShrink: 0 }} />
            <span style={{ fontWeight: '700', color: '#0f172a', flexShrink: 0 }}>Destination:</span>
            <span style={{ color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{riderAddress}</span>
          </div>
        </div>

        {/* Scrollable Server-Timestamped Timeline */}
        <div className="tracking-timeline-scroll">
          {steps.map((st, i) => {
            const isDone = i <= currentStep;
            const isCurrent = i === currentStep;
            return (
              <div key={st.label} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: isDone ? '#10b981' : '#e2e8f0', color: isDone ? 'white' : '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: '800', flexShrink: 0 }}>
                  {isDone ? <CheckCircle size={14} /> : i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '0.84rem', fontWeight: isCurrent ? '800' : '600', color: isCurrent ? '#047857' : '#1e293b' }}>{st.label}</div>
                    <div style={{ fontSize: '0.72rem', color: '#475569', fontWeight: '600' }}>{st.time}</div>
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{st.desc}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Masked Rider Contact Footer */}
        <div style={{ padding: '0.65rem 1.25rem', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', color: 'white', fontSize: '0.8rem' }}>
              {riderName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0f172a' }}>{riderName}</div>
              <div style={{ fontSize: '0.72rem', color: '#475569' }}>{riderPhone ? `Phone: ${riderPhone}` : 'Delivery Pilot'}</div>
            </div>
          </div>
          {riderPhone && (
            <span className="btn btn-outline" style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', borderRadius: '8px', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Phone size={13} color="#10b981" />
              <span>{riderPhone}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
