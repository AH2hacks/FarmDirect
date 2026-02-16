/**
 * API Service Layer
 * 
 * Centralized HTTP client for communicating with the Flask backend.
 * Automatically attaches Firebase ID token to every request.
 */
import axios from 'axios';
import { auth } from '../config/firebase';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// ── Request Interceptor: attach Firebase token ──
api.interceptors.request.use(
    async (config) => {
        try {
            const user = auth.currentUser;
            if (user) {
                const token = await user.getIdToken();
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch (err) {
            console.warn('Failed to get Firebase token:', err.message);
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// ── Response Interceptor: handle common errors ──
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            const { status, data } = error.response;

            if (status === 401) {
                console.warn('Unauthorized — token may be expired');
                // Optionally trigger re-login
            }

            // Return a consistent error shape
            return Promise.reject({
                status,
                message: data?.message || 'Something went wrong',
                data: data,
            });
        }
        // Network error / timeout
        return Promise.reject({
            status: 0,
            message: error.message || 'Network error — is the backend running?',
            data: null,
        });
    }
);


// ═══════════════════════════════════════════════
//  AUTH APIs
// ═══════════════════════════════════════════════

export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data = {}) => api.post('/auth/login', data),
    getProfile: () => api.get('/auth/profile'),
    updateProfile: (data) => api.put('/auth/profile', data),
    updateLanguage: (language) => api.put('/auth/language', { language }),
};


// ═══════════════════════════════════════════════
//  MARKETPLACE / PRODUCT APIs
// ═══════════════════════════════════════════════

export const productAPI = {
    // Farmer
    addProduct: (data) => api.post('/products', data),
    updateProduct: (id, data) => api.put(`/products/${id}`, data),
    deleteProduct: (id) => api.delete(`/products/${id}`),
    getMyProducts: (params = {}) => api.get('/products/my', { params }),

    // Consumer
    browseMarketplace: (params = {}) => api.get('/marketplace', { params }),
    searchProducts: (q, params = {}) => api.get('/marketplace/search', { params: { q, ...params } }),
    getProduct: (id) => api.get(`/products/${id}`),
};


// ═══════════════════════════════════════════════
//  CART APIs
// ═══════════════════════════════════════════════

export const cartAPI = {
    getCart: () => api.get('/cart'),
    addToCart: (product_id, quantity = 1) => api.post('/cart', { product_id, quantity }),
    updateCartItem: (id, quantity) => api.put(`/cart/${id}`, { quantity }),
    removeFromCart: (id) => api.delete(`/cart/${id}`),
    clearCart: () => api.delete('/cart'),
};


// ═══════════════════════════════════════════════
//  ORDER APIs
// ═══════════════════════════════════════════════

export const orderAPI = {
    createOrder: (data) => api.post('/orders', data),
    createOrdersFromCart: (data = {}) => api.post('/orders/from-cart', data),
    listOrders: (params = {}) => api.get('/orders', { params }),
    getOrder: (id) => api.get(`/orders/${id}`),
    confirmOrder: (id) => api.patch(`/orders/${id}/confirm`),
    updateOrderStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
};


// ═══════════════════════════════════════════════
//  AI APIs
// ═══════════════════════════════════════════════

export const aiAPI = {
    getPriceSuggestion: (params) => api.get('/ai/price-suggestion', { params }),
    getForecast: (params) => api.get('/ai/forecast', { params }),
    getSmartMatch: (params = {}) => api.get('/ai/match', { params }),
    getWeather: (params = {}) => api.get('/ai/weather', { params }),
};


// ═══════════════════════════════════════════════
//  LOGISTICS APIs
// ═══════════════════════════════════════════════

export const logisticsAPI = {
    calculateRoute: (data) => api.post('/logistics/calculate', data),
    assignLogistics: (data) => api.post('/logistics/assign', data),
    trackDelivery: (orderId) => api.get(`/logistics/${orderId}/track`),
    updateDeliveryStatus: (orderId, status) => api.patch(`/logistics/${orderId}/status`, { status }),
    getProviders: () => api.get('/logistics/providers'),
    getTransportationPartners: () => api.get('/transportation'),
};


// ═══════════════════════════════════════════════
//  PAYMENT APIs
// ═══════════════════════════════════════════════

export const paymentAPI = {
    createPaymentOrder: (order_id) => api.post('/payments/create-order', { order_id }),
    verifyPayment: (data) => api.post('/payments/verify', data),
    getPaymentStatus: (orderId) => api.get(`/payments/${orderId}`),
};


// ═══════════════════════════════════════════════
//  ADMIN APIs
// ═══════════════════════════════════════════════

export const adminAPI = {
    getDashboard: () => api.get('/admin/dashboard'),
    getUsers: (params = {}) => api.get('/admin/users', { params }),
    getTransactions: (params = {}) => api.get('/admin/transactions', { params }),
    getAIMetrics: () => api.get('/admin/ai-metrics'),
    getSystemHealth: () => api.get('/admin/system-health'),
};


// ═══════════════════════════════════════════════
//  SCHEMES API
// ═══════════════════════════════════════════════

export const schemeAPI = {
    getSchemes: (params = {}) => api.get('/schemes', { params }),
};


export default api;
