import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar/Navbar';
import Sidebar from '../../components/Sidebar/Sidebar';
import Card from '../../components/Card/Card';
import Button from '../../components/Button/Button';
import { useLanguage } from '../../context/LanguageContext';
import { productAPI } from '../../services/api';
import './ProductListing.css';

export default function ProductListing() {
    const { t } = useLanguage();
    const [products, setProducts] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        name: '', price: '', quantity: '', unit: 'kg', category: '', description: '', emoji: '🌿', is_organic: false,
    });

    const sidebarItems = [
        { path: '/farmer/dashboard', label: t('overview'), icon: '🏠' },
        { path: '/farmer/products', label: t('myProducts'), icon: '📦', exact: true },
        { path: '/farmer/market-insights', label: t('marketInsights'), icon: '📊' },
        { path: '/farmer/logistics', label: t('logistics'), icon: '🚛' },
        { path: '/farmer/tutorials', label: t('tutorials'), icon: '📚' },
        { path: '/farmer/schemes', label: t('govtSchemes'), icon: '🏛️' },
        { path: '/farmer/export-guidance', label: t('exportGuidance'), icon: '🌍' },
        { path: '/farmer/payments', label: t('payments'), icon: '💳' },
    ];

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await productAPI.getMyProducts();
            setProducts(res.data?.data?.products || []);
        } catch (err) {
            console.error('Failed to fetch products:', err);
            setError(t('failedLoadProducts'));
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '', price: '', quantity: '', unit: 'kg', category: '', description: '', emoji: '🌿', is_organic: false,
        });
        setEditingProduct(null);
        setShowForm(false);
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        const payload = {
            name: formData.name,
            price: parseFloat(formData.price),
            quantity: parseFloat(formData.quantity),
            unit: formData.unit,
            category: formData.category,
            description: formData.description,
            emoji: formData.emoji,
            is_organic: formData.is_organic,
        };

        try {
            if (editingProduct) {
                await productAPI.updateProduct(editingProduct.id, payload);
            } else {
                await productAPI.addProduct(payload);
            }
            resetForm();
            await fetchProducts();
        } catch (err) {
            console.error('Failed to save product:', err);
            setError(err.message || 'Failed to save product.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name,
            price: product.price.toString(),
            quantity: product.quantity.toString(),
            unit: product.unit || 'kg',
            category: product.category || '',
            description: product.description || '',
            emoji: product.emoji || '🌿',
            is_organic: product.is_organic || false,
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('deleteConfirm'))) return;

        try {
            await productAPI.deleteProduct(id);
            await fetchProducts();
        } catch (err) {
            console.error('Failed to delete product:', err);
            setError(err.message || 'Failed to delete product.');
        }
    };

    const formatCurrency = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

    return (
        <div className="dashboard-page">
            <Navbar />
            <div className="dashboard-layout">
                <Sidebar
                    items={sidebarItems}
                    title={t('farmerDashboard')}
                    subtitle={t('manageYourProducts')}
                    avatar="👨‍🌾"
                />
                <main className="dashboard-main">
                    <div className="dashboard-content">
                        <div className="welcome-section">
                            <div>
                                <h1 className="welcome-title">{t('myProducts')}</h1>
                                <p className="welcome-subtitle">
                                    {loading ? t('loading') : `${products.length} ${products.length !== 1 ? t('productsListed') : t('productListed')}`}
                                </p>
                            </div>
                            <Button variant="primary" icon={showForm ? '✕' : '➕'} onClick={() => { if (showForm) resetForm(); else setShowForm(true); }}>
                                {showForm ? t('cancel') : t('addProduct')}
                            </Button>
                        </div>

                        {error && (
                            <div className="error-banner" style={{ padding: '1rem', background: 'var(--red-50, #fef2f2)', borderRadius: '8px', color: 'var(--red-600, #dc2626)', marginBottom: '1rem' }}>
                                ⚠️ {error}
                            </div>
                        )}

                        {/* Add/Edit Product Form */}
                        {showForm && (
                            <Card variant="bordered" className="animate-fade-in-up">
                                <h3 className="form-section-title">
                                    {editingProduct ? `✏️ ${t('editProduct')}` : `➕ ${t('addNewProduct')}`}
                                </h3>
                                <form className="product-form" onSubmit={handleSubmit}>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>{t('productName')}</label>
                                            <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder={t('productName')} required disabled={submitting} />
                                        </div>
                                        <div className="form-group">
                                            <label>{t('emojiIcon')}</label>
                                            <input type="text" name="emoji" value={formData.emoji} onChange={handleChange} placeholder="🌿" maxLength="5" disabled={submitting} />
                                        </div>
                                    </div>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>{t('pricePerUnit')}</label>
                                            <input type="number" name="price" value={formData.price} onChange={handleChange} placeholder={t('pricePerUnit')} required min="0" step="0.01" disabled={submitting} />
                                        </div>
                                        <div className="form-group">
                                            <label>{t('quantity')}</label>
                                            <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} placeholder={t('quantity')} required min="0" step="0.1" disabled={submitting} />
                                        </div>
                                        <div className="form-group">
                                            <label>{t('unit')}</label>
                                            <select name="unit" value={formData.unit} onChange={handleChange} disabled={submitting}>
                                                <option value="kg">{t('kg')}</option>
                                                <option value="quintal">{t('quintal')}</option>
                                                <option value="ton">{t('ton')}</option>
                                                <option value="dozen">{t('dozen')}</option>
                                                <option value="piece">{t('piece')}</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>{t('category')}</label>
                                            <select name="category" value={formData.category} onChange={handleChange} disabled={submitting}>
                                                <option value="">{t('selectCategory')}</option>
                                                <option value="vegetables">{t('vegetables')}</option>
                                                <option value="fruits">{t('fruits')}</option>
                                                <option value="grains">{t('grains')}</option>
                                                <option value="pulses">{t('pulses')}</option>
                                                <option value="spices">{t('spices')}</option>
                                                <option value="dairy">{t('dairy')}</option>
                                                <option value="other">{t('other')}</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label className="checkbox-label" style={{ marginTop: '1.5rem' }}>
                                                <input type="checkbox" name="is_organic" checked={formData.is_organic} onChange={handleChange} disabled={submitting} />
                                                🌱 {t('organicProduct')}
                                            </label>
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label>{t('description')}</label>
                                        <textarea name="description" value={formData.description} onChange={handleChange} placeholder={t('describeProduct')} rows="3" disabled={submitting}></textarea>
                                    </div>
                                    <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
                                        {submitting ? `⏳ ${t('saving')}` : editingProduct ? t('updateProduct') : t('addProduct')}
                                    </Button>
                                </form>
                            </Card>
                        )}

                        {/* Product Grid */}
                        {loading ? (
                            <div className="loading-placeholder" style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
                                {t('loadingProducts')}
                            </div>
                        ) : products.length === 0 ? (
                            <Card variant="elevated">
                                <div className="empty-state" style={{ textAlign: 'center', padding: '3rem' }}>
                                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
                                    <h3>{t('noProductsYet')}</h3>
                                    <p style={{ color: 'var(--gray-500)', marginBottom: '1rem' }}>{t('startSelling')}</p>
                                    <Button variant="primary" icon="➕" onClick={() => setShowForm(true)}>{t('addFirstProduct')}</Button>
                                </div>
                            </Card>
                        ) : (
                            <div className="products-grid">
                                {products.map(product => (
                                    <Card key={product.id} variant="elevated" className="product-card">
                                        <div className="product-header">
                                            <span className="product-emoji">{product.emoji || '🌿'}</span>
                                            <div className="product-badges">
                                                {product.is_organic && <span className="badge organic">🌱 {t('organic')}</span>}
                                                <span className={`badge ${product.is_active ? 'active' : 'inactive'}`}>
                                                    {product.is_active ? t('active') : t('inactive')}
                                                </span>
                                            </div>
                                        </div>
                                        <h3 className="product-name">{product.name}</h3>
                                        <p className="product-category">{product.category || t('uncategorized')}</p>
                                        <div className="product-details">
                                            <div className="product-price">{formatCurrency(product.price)}<span>/{product.unit}</span></div>
                                            <div className="product-quantity">{product.quantity} {product.unit}</div>
                                        </div>
                                        {product.description && (
                                            <p className="product-description">{product.description}</p>
                                        )}
                                        <div className="product-actions">
                                            <Button variant="outline" size="sm" icon="✏️" onClick={() => handleEdit(product)}>{t('edit')}</Button>
                                            <Button variant="danger" size="sm" icon="🗑️" onClick={() => handleDelete(product.id)}>{t('delete')}</Button>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
