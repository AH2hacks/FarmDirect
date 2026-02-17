import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
    const { isAuthenticated, user, loading } = useAuth();

    // Show nothing while checking auth state
    if (loading) {
        return (
            <div className="loading-screen" style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                height: '100vh', fontSize: '1.2rem', color: 'var(--gray-500)',
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🌱</div>
                    Loading...
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Normalize buyer/consumer as equivalent roles
    const normalizeRole = (r) => (r === 'buyer' || r === 'consumer') ? 'consumer' : r;
    const normalizedUserRole = user ? normalizeRole(user.role) : null;
    const normalizedAllowed = allowedRoles.map(normalizeRole);

    if (normalizedAllowed.length > 0 && normalizedUserRole && !normalizedAllowed.includes(normalizedUserRole)) {
        return <Navigate to="/" replace />;
    }

    return children;
}
