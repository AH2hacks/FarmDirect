import { useState, useEffect, useRef } from 'react';
import Navbar from '../../components/Navbar/Navbar';
import Sidebar from '../../components/Sidebar/Sidebar';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import { useLanguage } from '../../context/LanguageContext';
import { logisticsAPI, orderAPI } from '../../services/api';
import './Logistics.css';

export default function Logistics() {
    const { t } = useLanguage();
    const [providers, setProviders] = useState([]);
    const [orders, setOrders] = useState([]);
    const [showRequest, setShowRequest] = useState(false);
    const [selectedProvider, setSelectedProvider] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [calculating, setCalculating] = useState(false);
    const [error, setError] = useState(null);
    const [routeEstimate, setRouteEstimate] = useState(null);
    const [requestForm, setRequestForm] = useState({
        product: '', quantity: '', pickup: '', destination: '', date: '', orderId: '',
    });

    // Map refs
    const mapContainerRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const routeLayerRef = useRef(null);

    const sidebarItems = [
        { path: '/farmer/dashboard', label: t('overview'), icon: '🏠' },
        { path: '/farmer/products', label: t('myProducts'), icon: '📦' },
        { path: '/farmer/market-insights', label: t('marketInsights'), icon: '📊' },
        { path: '/farmer/logistics', label: t('logistics'), icon: '🚛', exact: true },
        { path: '/farmer/tutorials', label: t('tutorials'), icon: '📚' },
        { path: '/farmer/schemes', label: t('govtSchemes'), icon: '🏛️' },
        { path: '/farmer/export-guidance', label: t('exportGuidance'), icon: '🌍' },
        { path: '/farmer/payments', label: t('payments'), icon: '💳' },
    ];

    useEffect(() => {
        fetchData();
    }, []);

    // Initialize or update map when route data changes
    useEffect(() => {
        if (routeEstimate && mapContainerRef.current) {
            initMap(routeEstimate);
        }
        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, [routeEstimate]);

    const initMap = (data) => {
        const L = window.L;
        if (!L) return;

        // Remove old map if exists
        if (mapInstanceRef.current) {
            mapInstanceRef.current.remove();
            mapInstanceRef.current = null;
        }

        const originLat = data.origin_lat;
        const originLng = data.origin_lng;
        const destLat = data.dest_lat;
        const destLng = data.dest_lng;

        if (!originLat || !destLat) return;

        // Create map
        const map = L.map(mapContainerRef.current, {
            scrollWheelZoom: true,
            zoomControl: true,
        });
        mapInstanceRef.current = map;

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | LocationIQ',
            maxZoom: 18,
        }).addTo(map);

        // Custom icons
        const pickupIcon = L.divIcon({
            html: '<div style="background:#16a34a;color:white;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 2px 8px rgba(0,0,0,.3);border:2px solid white;">📍</div>',
            className: 'custom-marker',
            iconSize: [32, 32],
            iconAnchor: [16, 32],
        });

        const destIcon = L.divIcon({
            html: '<div style="background:#dc2626;color:white;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 2px 8px rgba(0,0,0,.3);border:2px solid white;">🏁</div>',
            className: 'custom-marker',
            iconSize: [32, 32],
            iconAnchor: [16, 32],
        });

        // Add markers
        const originName = typeof data.origin === 'string' ? data.origin : 'Pickup';
        const destName = typeof data.destination === 'string' ? data.destination : 'Destination';

        L.marker([originLat, originLng], { icon: pickupIcon })
            .addTo(map)
            .bindPopup(`<b>📍 Pickup</b><br/>${originName}`);

        L.marker([destLat, destLng], { icon: destIcon })
            .addTo(map)
            .bindPopup(`<b>🏁 Destination</b><br/>${destName}`);

        // Draw route if geometry available
        if (data.route_geometry && data.route_geometry.coordinates) {
            const coords = data.route_geometry.coordinates.map(c => [c[1], c[0]]);
            const routeLine = L.polyline(coords, {
                color: '#16a34a',
                weight: 4,
                opacity: 0.8,
                dashArray: null,
            }).addTo(map);
            map.fitBounds(routeLine.getBounds(), { padding: [40, 40] });
        } else {
            // Fallback: draw straight line
            const line = L.polyline(
                [[originLat, originLng], [destLat, destLng]],
                { color: '#16a34a', weight: 3, opacity: 0.6, dashArray: '8 4' }
            ).addTo(map);
            map.fitBounds(line.getBounds(), { padding: [40, 40] });
        }
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const [providersRes, ordersRes] = await Promise.allSettled([
                logisticsAPI.getProviders(),
                orderAPI.listOrders(),
            ]);

            if (providersRes.status === 'fulfilled') {
                setProviders(providersRes.value.data?.data?.providers || []);
            }
            if (ordersRes.status === 'fulfilled') {
                setOrders(ordersRes.value.data?.data?.orders || []);
            }
        } catch (err) {
            console.error('Failed to fetch logistics data:', err);
            setError(t('errorLoading'));
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setRequestForm({ ...requestForm, [e.target.name]: e.target.value });
    };

    const handleCalculateRoute = async () => {
        if (!requestForm.pickup || !requestForm.destination) return;
        setCalculating(true);
        setError(null);
        try {
            const res = await logisticsAPI.calculateRoute({
                origin: requestForm.pickup,
                destination: requestForm.destination,
                weight: parseFloat(requestForm.quantity) || 0,
            });
            const data = res.data?.data || null;
            setRouteEstimate(data);
            if (!data) {
                setError('Could not calculate route. Please check the addresses.');
            }
        } catch (err) {
            console.error('Route calculation failed:', err);
            const msg = err.response?.data?.message || 'Route calculation failed. Please try different addresses.';
            setError(msg);
        } finally {
            setCalculating(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedProvider) {
            setError(t('selectTransportProvider'));
            return;
        }

        setSubmitting(true);
        setError(null);

        try {
            if (requestForm.orderId) {
                await logisticsAPI.assignLogistics({
                    order_id: parseInt(requestForm.orderId),
                    provider: selectedProvider.id,
                    origin_address: requestForm.pickup,
                    destination_address: requestForm.destination,
                });
            }

            setShowRequest(false);
            setSelectedProvider(null);
            setRouteEstimate(null);
            setRequestForm({ product: '', quantity: '', pickup: '', destination: '', date: '', orderId: '' });
            await fetchData();
        } catch (err) {
            console.error('Failed to request pickup:', err);
            setError(err.response?.data?.message || err.message || t('errorLoading'));
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'delivered': return 'status-success';
            case 'in_transit': return 'status-info';
            case 'confirmed': return 'status-warning';
            default: return 'status-pending';
        }
    };

    const getStatusStep = (status) => {
        switch (status) {
            case 'delivered': return 4;
            case 'in_transit': return 3;
            case 'confirmed': return 2;
            default: return 1;
        }
    };

    const formatStatus = (status) => {
        return (status || '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    };

    const activeDeliveries = orders.filter(o =>
        ['confirmed', 'in_transit'].includes(o.status)
    );

    const deliverySteps = [t('ordered'), t('confirmed'), t('inTransit'), t('delivered')];

    return (
        <div className="dashboard-page">
            <Navbar />
            <div className="dashboard-layout">
                <Sidebar
                    items={sidebarItems}
                    title={t('farmerDashboard')}
                    subtitle={t('trackShipments')}
                    avatar="👨‍🌾"
                />
                <main className="dashboard-main">
                    <div className="dashboard-content">
                        <div className="welcome-section">
                            <div>
                                <h1 className="welcome-title">{t('logisticsDelivery')}</h1>
                                <p className="welcome-subtitle">{t('requestPickupsTrack')}</p>
                            </div>
                            <Button variant="primary" icon="🚛" onClick={() => setShowRequest(!showRequest)}>
                                {showRequest ? t('cancel') : t('requestPickup')}
                            </Button>
                        </div>

                        {error && (
                            <div className="error-banner" style={{ padding: '1rem', background: 'var(--red-50, #fef2f2)', borderRadius: '8px', color: 'var(--red-600, #dc2626)', marginBottom: '1rem' }}>
                                ⚠️ {error}
                            </div>
                        )}

                        {/* Request Pickup Form */}
                        {showRequest && (
                            <Card variant="bordered" className="animate-fade-in-up">
                                <h3 className="form-section-title">🚛 {t('requestPickup')}</h3>
                                <form className="product-form" onSubmit={handleSubmit}>
                                    {orders.filter(o => o.status === 'confirmed').length > 0 && (
                                        <div className="form-group">
                                            <label>{t('linkToOrder')}</label>
                                            <select name="orderId" value={requestForm.orderId} onChange={handleChange}>
                                                <option value="">{t('selectOrder')}</option>
                                                {orders.filter(o => o.status === 'confirmed').map(o => (
                                                    <option key={o.id} value={o.id}>
                                                        {t('order')} #{o.id} — ₹{o.total_price}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>{t('product')}</label>
                                            <input type="text" name="product" value={requestForm.product} onChange={handleChange} placeholder={t('product')} required disabled={submitting} />
                                        </div>
                                        <div className="form-group">
                                            <label>{t('quantity')}</label>
                                            <input type="text" name="quantity" value={requestForm.quantity} onChange={handleChange} placeholder={t('quantity')} required disabled={submitting} />
                                        </div>
                                    </div>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>{t('pickupLocation')}</label>
                                            <input type="text" name="pickup" value={requestForm.pickup} onChange={handleChange} placeholder="e.g. Indore, Madhya Pradesh" required disabled={submitting} />
                                        </div>
                                        <div className="form-group">
                                            <label>{t('destination')}</label>
                                            <input type="text" name="destination" value={requestForm.destination} onChange={handleChange} placeholder="e.g. Bhopal, Madhya Pradesh" required disabled={submitting} />
                                        </div>
                                    </div>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>{t('preferredDate')}</label>
                                            <input type="date" name="date" value={requestForm.date} onChange={handleChange} required disabled={submitting} />
                                        </div>
                                        <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
                                            <Button type="button" variant="outline" onClick={handleCalculateRoute} disabled={calculating}>
                                                {calculating ? '⏳ Calculating...' : `📍 ${t('calculateRoute')}`}
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Route Estimate + Map */}
                                    {routeEstimate && (
                                        <div className="route-result animate-fade-in">
                                            <div className="route-estimate">
                                                <h4>📍 {t('routeEstimate')}</h4>
                                                <div className="estimate-grid">
                                                    <div className="estimate-item">
                                                        <span className="estimate-label">{t('distance')}</span>
                                                        <strong className="estimate-value">{routeEstimate.distance || '—'} km</strong>
                                                        <span className="estimate-type">
                                                            {routeEstimate.route_type === 'driving' ? '🚗 Real road distance' : '📐 Estimated'}
                                                        </span>
                                                    </div>
                                                    <div className="estimate-item">
                                                        <span className="estimate-label">🕐 Driving Time</span>
                                                        <strong className="estimate-value">{routeEstimate.driving_time || '—'}</strong>
                                                    </div>
                                                    <div className="estimate-item">
                                                        <span className="estimate-label">{t('estCost')}</span>
                                                        <strong className="estimate-value">₹{routeEstimate.estimated_cost || '—'}</strong>
                                                    </div>
                                                    <div className="estimate-item">
                                                        <span className="estimate-label">{t('eta')}</span>
                                                        <strong className="estimate-value">{routeEstimate.eta || '—'}</strong>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Interactive Map */}
                                            <div className="route-map-wrapper">
                                                <div className="route-map-header">
                                                    <span>🗺️ Route Map</span>
                                                    <span className="map-badge">
                                                        {routeEstimate.route_type === 'driving' ? '🟢 Live Route' : '🟡 Estimated'}
                                                    </span>
                                                </div>
                                                <div
                                                    ref={mapContainerRef}
                                                    id="logistics-map"
                                                    className="route-map"
                                                />
                                                <div className="map-legend">
                                                    <span>📍 <strong>{routeEstimate.origin || 'Pickup'}</strong></span>
                                                    <span className="legend-arrow">→</span>
                                                    <span>🏁 <strong>{routeEstimate.destination || 'Destination'}</strong></span>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Transport Providers */}
                                    <h4 className="providers-title">{t('chooseTransportProvider')}</h4>
                                    {loading ? (
                                        <div className="loading-placeholder">{t('loadingProviders')}</div>
                                    ) : (
                                        <div className="providers-grid">
                                            {providers.map(provider => (
                                                <div
                                                    key={provider.id}
                                                    className={`provider-card ${selectedProvider?.id === provider.id ? 'selected' : ''} ${!provider.available ? 'unavailable' : ''}`}
                                                    onClick={() => provider.available && setSelectedProvider(provider)}
                                                >
                                                    <div className="provider-header">
                                                        <span className="provider-icon">🚛</span>
                                                        <div>
                                                            <h4>{provider.name}</h4>
                                                            <span className="provider-type">{provider.type || provider.vehicle_type}</span>
                                                        </div>
                                                    </div>
                                                    <div className="provider-details">
                                                        <span>⭐ {provider.rating}</span>
                                                        <span>₹{provider.pricePerKm || provider.price_per_km}/km</span>
                                                        <span className={provider.available ? 'avail-yes' : 'avail-no'}>
                                                            {provider.available ? `✅ ${t('available')}` : `❌ ${t('unavailable')}`}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <Button type="submit" variant="primary" size="lg" fullWidth icon="🚛" disabled={submitting}>
                                        {submitting ? `⏳ ${t('submitting')}` : t('confirmPickupRequest')}
                                    </Button>
                                </form>
                            </Card>
                        )}

                        {/* Active Deliveries Status */}
                        {activeDeliveries.length > 0 && (
                            <Card title={t('activeDeliveries')} icon="📍" variant="elevated">
                                <div className="active-deliveries">
                                    {activeDeliveries.map(order => (
                                        <div className="delivery-tracker" key={order.id}>
                                            <div className="delivery-info-row">
                                                <div>
                                                    <strong>{t('order')} #{order.id}</strong>
                                                    <p>₹{order.total_price} · {order.quantity} {t('units')}</p>
                                                </div>
                                                <span className={`status-badge ${getStatusClass(order.status)}`}>
                                                    {formatStatus(order.status)}
                                                </span>
                                            </div>
                                            <div className="delivery-steps">
                                                {deliverySteps.map((step, i) => (
                                                    <div key={step} className={`delivery-step ${i < getStatusStep(order.status) ? 'completed' : ''}`}>
                                                        <div className="step-dot"></div>
                                                        <span className="step-label">{step}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        )}

                        {/* Order History */}
                        <Card title={t('orderHistory')} icon="📋" variant="elevated">
                            {loading ? (
                                <div className="loading-placeholder">{t('loadingOrders')}</div>
                            ) : orders.length === 0 ? (
                                <div className="empty-state" style={{ padding: '2rem', textAlign: 'center' }}>
                                    {t('noOrdersDisplay')}
                                </div>
                            ) : (
                                <div className="table-container">
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                <th>{t('orderId')}</th>
                                                <th>{t('total')}</th>
                                                <th>{t('quantity')}</th>
                                                <th>{t('date')}</th>
                                                <th>{t('status')}</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {orders.map(o => (
                                                <tr key={o.id}>
                                                    <td><strong>#{o.id}</strong></td>
                                                    <td>₹{o.total_price?.toLocaleString()}</td>
                                                    <td>{o.quantity}</td>
                                                    <td>{o.created_at ? new Date(o.created_at).toLocaleDateString() : '—'}</td>
                                                    <td><span className={`status-badge ${getStatusClass(o.status)}`}>{formatStatus(o.status)}</span></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </Card>
                    </div>
                </main>
            </div>
        </div>
    );
}
