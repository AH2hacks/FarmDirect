import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar/Navbar';
import Sidebar from '../../components/Sidebar/Sidebar';
import Card from '../../components/Card/Card';
import { useLanguage } from '../../context/LanguageContext';
import { aiAPI } from '../../services/api';
import './MarketInsights.css';

export default function MarketInsights() {
    const { t } = useLanguage();
    const [priceData, setPriceData] = useState(null);
    const [forecast, setForecast] = useState(null);
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCrop, setSelectedCrop] = useState('tomato');
    const [customCrop, setCustomCrop] = useState('');
    const [userLocation, setUserLocation] = useState({ lat: null, lng: null, name: '' });

    const sidebarItems = [
        { path: '/farmer/dashboard', label: t('overview'), icon: '🏠' },
        { path: '/farmer/products', label: t('myProducts'), icon: '📦' },
        { path: '/farmer/market-insights', label: t('marketInsights'), icon: '📊', exact: true },
        { path: '/farmer/logistics', label: t('logistics'), icon: '🚛' },
        { path: '/farmer/tutorials', label: t('tutorials'), icon: '📚' },
        { path: '/farmer/schemes', label: t('govtSchemes'), icon: '🏛️' },
        { path: '/farmer/export-guidance', label: t('exportGuidance'), icon: '🌍' },
        { path: '/farmer/payments', label: t('payments'), icon: '💳' },
    ];

    const popularCrops = ['tomato', 'onion', 'potato', 'rice', 'wheat', 'sugarcane', 'soybean', 'cotton', 'maize', 'mustard'];

    // Get user's current location on mount
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    setUserLocation({
                        lat: pos.coords.latitude,
                        lng: pos.coords.longitude,
                        name: '',  // will be filled by weather response
                    });
                },
                () => {
                    // Permission denied — use default
                    setUserLocation({ lat: null, lng: null, name: 'Maharashtra' });
                },
                { timeout: 5000 }
            );
        }
    }, []);

    useEffect(() => {
        fetchInsights();
    }, [selectedCrop, userLocation.lat]);

    const handleCustomCropSearch = (e) => {
        e.preventDefault();
        const crop = customCrop.trim().toLowerCase();
        if (crop) {
            setSelectedCrop(crop);
        }
    };

    const fetchInsights = async () => {
        setLoading(true);
        setError(null);

        // Build location params
        const locParams = {};
        if (userLocation.lat && userLocation.lng) {
            locParams.lat = userLocation.lat;
            locParams.lng = userLocation.lng;
        } else {
            locParams.region = 'Maharashtra';
        }

        try {
            const [priceRes, forecastRes, weatherRes] = await Promise.allSettled([
                aiAPI.getPriceSuggestion({ crop: selectedCrop, quantity: 100, ...locParams }),
                aiAPI.getForecast({ crop: selectedCrop, ...locParams }),
                aiAPI.getWeather(locParams),
            ]);

            if (priceRes.status === 'fulfilled') {
                setPriceData(priceRes.value.data?.data || null);
            }
            if (forecastRes.status === 'fulfilled') {
                setForecast(forecastRes.value.data?.data || null);
            }
            if (weatherRes.status === 'fulfilled') {
                setWeather(weatherRes.value.data?.data || null);
            }
        } catch (err) {
            console.error('Failed to fetch market insights:', err);
            setError(t('errorLoading'));
        } finally {
            setLoading(false);
        }
    };

    // Helper: get max demand from forecast array for bar scaling
    const getMaxDemand = (forecastData) => {
        if (!forecastData) return 100;
        // Support both field names: forecast (backend) and forecast_periods (old)
        const periods = forecastData.forecast || forecastData.forecast_periods || [];
        const demands = periods.map(p => p.predicted_demand || p.demand || 0);
        return Math.max(...demands, 1);
    };

    return (
        <div className="dashboard-page">
            <Navbar />
            <div className="dashboard-layout">
                <Sidebar
                    items={sidebarItems}
                    title={t('farmerDashboard')}
                    subtitle={t('marketIntelligence')}
                    avatar="👨‍🌾"
                />
                <main className="dashboard-main">
                    <div className="dashboard-content">
                        <div className="welcome-section">
                            <div>
                                <h1 className="welcome-title">{t('marketInsightsTitle')}</h1>
                                <p className="welcome-subtitle">{t('aiPoweredAnalysis')}</p>
                            </div>
                        </div>

                        {/* Crop Selector with Search */}
                        <Card variant="elevated">
                            <div className="crop-selector">
                                <form className="crop-search-form" onSubmit={handleCustomCropSearch}>
                                    <input
                                        type="text"
                                        className="crop-search-input"
                                        placeholder="🔍 Type any crop name (e.g. soybean, cotton, mustard...)"
                                        value={customCrop}
                                        onChange={(e) => setCustomCrop(e.target.value)}
                                    />
                                    <button type="submit" className="crop-search-btn">Analyze</button>
                                </form>
                                <div className="crop-quick-label">Popular crops:</div>
                                <div className="crop-buttons">
                                    {popularCrops.map(crop => (
                                        <button
                                            key={crop}
                                            className={`crop-btn ${selectedCrop === crop ? 'active' : ''}`}
                                            onClick={() => { setSelectedCrop(crop); setCustomCrop(''); }}
                                        >
                                            {crop.charAt(0).toUpperCase() + crop.slice(1)}
                                        </button>
                                    ))}
                                </div>
                                <div className="crop-active-label">
                                    Showing insights for: <strong>{selectedCrop.charAt(0).toUpperCase() + selectedCrop.slice(1)}</strong>
                                </div>
                            </div>
                        </Card>

                        {error && (
                            <div className="error-banner" style={{ padding: '1rem', background: 'var(--red-50, #fef2f2)', borderRadius: '8px', color: 'var(--red-600, #dc2626)', marginBottom: '1rem' }}>
                                ⚠️ {error}
                            </div>
                        )}

                        <div className="insights-grid">
                            {/* Price Suggestion — now with LIVE market data */}
                            <Card title={`💰 ${t('aiPriceSuggestion')}`} variant="elevated">
                                {loading ? (
                                    <div className="loading-placeholder">{t('analyzingPrices')}</div>
                                ) : priceData && priceData.source !== 'baseline_adjusted' ? (
                                    <div className="price-suggestion">
                                        {/* Live data badge */}
                                        {priceData.source === 'live_mandi_data' && (
                                            <div className="live-badge">
                                                <span className="live-dot"></span>
                                                LIVE — {priceData.data_source || 'Govt. Mandi Data'}
                                                {priceData.last_updated && (
                                                    <span className="last-updated"> • Updated: {priceData.last_updated}</span>
                                                )}
                                            </div>
                                        )}
                                        {priceData.source === 'ml_model' && (
                                            <div className="source-badge ml-badge">🤖 AI Model Prediction</div>
                                        )}

                                        <div className="price-main">
                                            <div className="price-recommended">
                                                <span className="label">{t('recommendedPrice')}</span>
                                                <span className="value">₹{priceData.suggested_price || '—'}</span>
                                                <span className="unit">{t('perUnit')} {priceData.unit || t('kg')}</span>
                                            </div>
                                            {(priceData.market_average || priceData.min_price || priceData.max_price) && (
                                                <div className="price-comparison">
                                                    {priceData.market_average && (
                                                        <div className="comp-item">
                                                            <span>{t('marketAverage')}</span>
                                                            <strong>₹{priceData.market_average}</strong>
                                                        </div>
                                                    )}
                                                    {priceData.min_price && (
                                                        <div className="comp-item">
                                                            <span>{t('minPrice')}</span>
                                                            <strong>₹{priceData.min_price}</strong>
                                                        </div>
                                                    )}
                                                    {priceData.max_price && (
                                                        <div className="comp-item">
                                                            <span>{t('maxPrice')}</span>
                                                            <strong>₹{priceData.max_price}</strong>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Market details for live data */}
                                        {priceData.markets_sampled && (
                                            <div className="market-details">
                                                <span>📍 {priceData.markets_sampled} mandi(s) sampled in {priceData.region}</span>
                                                {priceData.arrival_date && <span> • Date: {priceData.arrival_date}</span>}
                                            </div>
                                        )}

                                        {priceData.confidence && (
                                            <div className="confidence-bar">
                                                <span>{t('confidence')}: {Math.round(priceData.confidence * 100)}%</span>
                                                <div className="bar-track">
                                                    <div className="bar-fill" style={{ width: `${priceData.confidence * 100}%` }}></div>
                                                </div>
                                            </div>
                                        )}

                                        {priceData.season && (
                                            <div className="season-info">
                                                🌾 Season: <strong>{priceData.season}</strong>
                                            </div>
                                        )}
                                    </div>
                                ) : priceData && priceData.source === 'baseline_adjusted' ? (
                                    <div className="insights-not-available">
                                        <span className="ina-icon">📭</span>
                                        <h4>Live price data not available</h4>
                                        <p>
                                            Real-time mandi price data for <strong>"{selectedCrop}"</strong> is not currently
                                            available on government portals (data.gov.in / Agmarknet).
                                        </p>
                                        <div className="ina-links">
                                            <a href="https://agmarknet.gov.in" target="_blank" rel="noopener noreferrer">🌐 Check Agmarknet</a>
                                            <a href="https://data.gov.in" target="_blank" rel="noopener noreferrer">📊 data.gov.in</a>
                                        </div>
                                        <p className="ina-note">{priceData.note}</p>
                                    </div>
                                ) : (
                                    <div className="empty-state">{t('noPriceData')} {selectedCrop}</div>
                                )}
                            </Card>

                            {/* Demand Forecast — FIXED field mapping */}
                            <Card title={`📈 ${t('demandForecast')}`} variant="elevated">
                                {loading ? (
                                    <div className="loading-placeholder">{t('forecastingDemand')}</div>
                                ) : forecast ? (
                                    <div className="forecast-content">
                                        {forecast.trend && (
                                            <div className="forecast-trend">
                                                <span className={`trend-badge ${forecast.trend === 'increasing' || forecast.trend === 'up' ? 'trend-up' :
                                                    forecast.trend === 'decreasing' || forecast.trend === 'down' ? 'trend-down' : 'trend-stable'
                                                    }`}>
                                                    {forecast.trend === 'increasing' || forecast.trend === 'up'
                                                        ? `📈 ${t('risingDemand')}`
                                                        : forecast.trend === 'decreasing' || forecast.trend === 'down'
                                                            ? `📉 ${t('declining')}`
                                                            : `➡️ ${t('stable')}`}
                                                </span>
                                                {forecast.avg_daily_demand && (
                                                    <span className="avg-demand">
                                                        Avg: {forecast.avg_daily_demand} units/day
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        {/* FIXED: supports both "forecast" (backend) and "forecast_periods" (old) */}
                                        {(forecast.forecast || forecast.forecast_periods) && (
                                            <div className="forecast-bars">
                                                {(forecast.forecast || forecast.forecast_periods).map((period, i) => (
                                                    <div className="forecast-bar-item" key={i}>
                                                        <div className="bar-container">
                                                            <div
                                                                className="bar"
                                                                style={{
                                                                    height: `${Math.min(
                                                                        ((period.predicted_demand || period.demand || 0) / getMaxDemand(forecast)) * 100,
                                                                        100
                                                                    )}%`
                                                                }}
                                                            ></div>
                                                        </div>
                                                        <span className="bar-label">
                                                            {period.day_name
                                                                ? period.day_name.substring(0, 3)
                                                                : period.label || period.month || `Day ${i + 1}`}
                                                        </span>
                                                        <span className="bar-value">
                                                            {Math.round(period.predicted_demand || period.demand || 0)}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {forecast.source && (
                                            <div className="forecast-source">
                                                Source: {forecast.source === 'historical_data' ? '📊 Real order data' : '📐 Baseline estimate'}
                                                {forecast.data_points > 0 && ` (${forecast.data_points} data points)`}
                                            </div>
                                        )}

                                        {forecast.confidence && (
                                            <div className="confidence-bar">
                                                <span>{t('confidence')}: {Math.round(forecast.confidence * 100)}%</span>
                                                <div className="bar-track">
                                                    <div className="bar-fill" style={{ width: `${forecast.confidence * 100}%` }}></div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="empty-state">{t('noForecastData')}</div>
                                )}
                            </Card>

                            {/* Weather — uses user's current location */}
                            <Card title={`🌤️ ${t('weatherInfo')}${weather?.region ? ` — ${weather.region}` : ''}`} variant="elevated">
                                {loading ? (
                                    <div className="loading-placeholder">{t('fetchingWeather')}{userLocation.lat ? ' (using your location)' : ''}</div>
                                ) : weather ? (
                                    <div className="weather-content">
                                        <div className="weather-main">
                                            <span className="weather-icon">
                                                {weather.condition === 'sunny' ? '☀️' :
                                                    weather.condition === 'rainy' ? '🌧️' :
                                                        weather.condition === 'cloudy' ? '☁️' : '🌤️'}
                                            </span>
                                            <div>
                                                <span className="weather-temp">{weather.temperature || weather.temp || '—'}°C</span>
                                                <span className="weather-condition">{weather.description || weather.condition || 'Unknown'}</span>
                                            </div>
                                        </div>
                                        {weather.humidity && (
                                            <div className="weather-details">
                                                <div className="weather-detail">
                                                    <span>💧 {t('humidity')}</span>
                                                    <strong>{weather.humidity}%</strong>
                                                </div>
                                                {weather.rainfall > 0 && (
                                                    <div className="weather-detail">
                                                        <span>🌧️ {t('rainfall')}</span>
                                                        <strong>{weather.rainfall} mm</strong>
                                                    </div>
                                                )}
                                                {weather.wind_speed && (
                                                    <div className="weather-detail">
                                                        <span>💨 {t('wind')}</span>
                                                        <strong>{weather.wind_speed} km/h</strong>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        {weather.advisory && (
                                            <div className="weather-advisory">
                                                <strong>🌾 {t('advisory')}:</strong> {weather.advisory}
                                            </div>
                                        )}
                                        {weather.source && (
                                            <div className="weather-source">
                                                {weather.source === 'openweathermap' ? '🌐 Live weather data' : '📐 Estimated data'}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="empty-state">{t('weatherUnavailable')}</div>
                                )}
                            </Card>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
