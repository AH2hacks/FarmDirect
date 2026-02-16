import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';

// Pages
import Landing from './pages/Landing/Landing';
import Login from './pages/Login/Login';
import FarmerRegister from './pages/FarmerRegister/FarmerRegister';
import BuyerRegister from './pages/BuyerRegister/BuyerRegister';
import FarmerDashboard from './pages/FarmerDashboard/FarmerDashboard';
import ProductListing from './pages/ProductListing/ProductListing';
import MarketInsights from './pages/MarketInsights/MarketInsights';
import Logistics from './pages/Logistics/Logistics';
import Payments from './pages/Payments/Payments';
import Tutorials from './pages/Tutorials/Tutorials';
import Schemes from './pages/Schemes/Schemes';
import ExportGuidance from './pages/ExportGuidance/ExportGuidance';
import AdminPanel from './pages/AdminPanel/AdminPanel';
import ConsumerDashboard from './pages/ConsumerDashboard/ConsumerDashboard';
import Profile from './pages/Profile/Profile';
import NotFound from './pages/NotFound/NotFound';
import VoiceAssistant from './components/VoiceAssistant/VoiceAssistant';

export default function App() {
    return (
        <>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/farmer/register" element={<FarmerRegister />} />
                <Route path="/buyer/register" element={<BuyerRegister />} />

                {/* Protected Farmer Routes */}
                <Route
                    path="/farmer/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={['farmer']}>
                            <FarmerDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/farmer/products"
                    element={
                        <ProtectedRoute allowedRoles={['farmer']}>
                            <ProductListing />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/farmer/market-insights"
                    element={
                        <ProtectedRoute allowedRoles={['farmer']}>
                            <MarketInsights />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/farmer/logistics"
                    element={
                        <ProtectedRoute allowedRoles={['farmer']}>
                            <Logistics />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/farmer/payments"
                    element={
                        <ProtectedRoute allowedRoles={['farmer']}>
                            <Payments />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/farmer/tutorials"
                    element={
                        <ProtectedRoute allowedRoles={['farmer']}>
                            <Tutorials />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/farmer/schemes"
                    element={
                        <ProtectedRoute allowedRoles={['farmer']}>
                            <Schemes />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/farmer/export-guidance"
                    element={
                        <ProtectedRoute allowedRoles={['farmer']}>
                            <ExportGuidance />
                        </ProtectedRoute>
                    }
                />

                {/* Protected Consumer/Buyer Routes */}
                <Route
                    path="/buyer/dashboard"
                    element={
                        <ProtectedRoute allowedRoles={['consumer']}>
                            <ConsumerDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Protected Profile Route (all roles) */}
                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute allowedRoles={['farmer', 'consumer', 'admin']}>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                {/* Protected Admin Routes */}
                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <AdminPanel />
                        </ProtectedRoute>
                    }
                />

                {/* 404 Catch-all */}
                <Route path="*" element={<NotFound />} />
            </Routes>
            <VoiceAssistant />
        </>
    );
}
