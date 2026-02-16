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

    const crops = ['tomato', 'onion', 'potato', 'rice', 'wheat', 'sugarcane'];

    useEffect(() => {
        fetchInsights();
    }, [selectedCrop]);

    const fetchInsights = async () => {
        setLoading(true);
        setError(null);
        try {
            const [priceRes, forecastRes, weatherRes] = await Promise.allSettled([
                aiAPI.getPriceSuggestion({ crop: selectedCrop, quantity: 100, region: 'Maharashtra' }),
                aiAPI.getForecast({ crop: selectedCrop, region: 'Maharashtra' }),
                aiAPI.getWeather({ region: 'Maharashtra' }),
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

                        {/* Crop Selector */}
                        <Card variant="elevated">
                            <div className="crop-selector">
                                <label>{t('selectCrop')}:</label>
                                <div className="crop-buttons">
                                    {crops.map(crop => (
                                        <button
                                            key={crop}
                                            className={`crop-btn ${selectedCrop === crop ? 'active' : ''}`}
                                            onClick={() => setSelectedCrop(crop)}
                                        >
                                            {crop.charAt(0).toUpperCase() + crop.slice(1)}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </Card>

                        {error && (
                            <div className="error-banner" style={{ padding: '1rem', background: 'var(--red-50, #fef2f2)', borderRadius: '8px', color: 'var(--red-600, #dc2626)', marginBottom: '1rem' }}>
                                ⚠️ {error}
                            </div>
                        )}

                        <div className="insights-grid">
                            {/* Price Suggestion */}
                            <Card title={`💰 ${t('aiPriceSuggestion')}`} variant="elevated">
                                {loading ? (
                                    <div className="loading-placeholder">{t('analyzingPrices')}</div>
                                ) : priceData ? (
                                    <div className="price-suggestion">
                                        <div className="price-main">
                                            <div className="price-recommended">
                                                <span className="label">{t('recommendedPrice')}</span>
                                                <span className="value">₹{priceData.suggested_price || priceData.recommended_price || '—'}</span>
                                                <span className="unit">{t('perUnit')} {priceData.unit || t('kg')}</span>
                                            </div>
                                            {priceData.market_average && (
                                                <div className="price-comparison">
                                                    <div className="comp-item">
                                                        <span>{t('marketAverage')}</span>
                                                        <strong>₹{priceData.market_average}</strong>
                                                    </div>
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
                                        {priceData.confidence && (
                                            <div className="confidence-bar">
                                                <span>{t('confidence')}: {Math.round(priceData.confidence * 100)}%</span>
                                                <div className="bar-track">
                                                    <div className="bar-fill" style={{ width: `${priceData.confidence * 100}%` }}></div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="empty-state">{t('noPriceData')} {selectedCrop}</div>
                                )}
                            </Card>

                            {/* Demand Forecast */}
                            <Card title={`📈 ${t('demandForecast')}`} variant="elevated">
                                {loading ? (
                                    <div className="loading-placeholder">{t('forecastingDemand')}</div>
                                ) : forecast ? (
                                    <div className="forecast-content">
                                        {forecast.trend && (
                                            <div className="forecast-trend">
                                                <span className={`trend-badge ${forecast.trend === 'up' ? 'trend-up' : forecast.trend === 'down' ? 'trend-down' : 'trend-stable'}`}>
                                                    {forecast.trend === 'up' ? `📈 ${t('risingDemand')}` : forecast.trend === 'down' ? `📉 ${t('declining')}` : `➡️ ${t('stable')}`}
                                                </span>
                                            </div>
                                        )}
                                        {forecast.forecast_periods && (
                                            <div className="forecast-bars">
                                                {forecast.forecast_periods.map((period, i) => (
                                                    <div className="forecast-bar-item" key={i}>
                                                        <div className="bar-container">
                                                            <div
                                                                className="bar"
                                                                style={{ height: `${Math.min((period.demand / (forecast.max_demand || 100)) * 100, 100)}%` }}
                                                            ></div>
                                                        </div>
                                                        <span className="bar-label">{period.label || period.month}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        {forecast.recommendation && (
                                            <div className="forecast-recommendation">
                                                <strong>💡 {t('recommendation')}:</strong> {forecast.recommendation}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="empty-state">{t('noForecastData')}</div>
                                )}
                            </Card>

                            {/* Weather */}
                            <Card title={`🌤️ ${t('weatherInfo')}`} variant="elevated">
                                {loading ? (
                                    <div className="loading-placeholder">{t('fetchingWeather')}</div>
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
                                                <span className="weather-condition">{weather.condition || 'Unknown'}</span>
                                            </div>
                                        </div>
                                        {weather.humidity && (
                                            <div className="weather-details">
                                                <div className="weather-detail">
                                                    <span>💧 {t('humidity')}</span>
                                                    <strong>{weather.humidity}%</strong>
                                                </div>
                                                {weather.rainfall && (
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
