import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

export default function Sidebar({ items, title, subtitle, avatar }) {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`} id="dashboard-sidebar">
            <button
                className="sidebar-toggle"
                onClick={() => setCollapsed(!collapsed)}
                title={collapsed ? 'Expand' : 'Collapse'}
            >
                {collapsed ? '»' : '«'}
            </button>

            {!collapsed && (
                <div className="sidebar-header">
                    <div className="sidebar-avatar">
                        {avatar || '👨‍🌾'}
                    </div>
                    <h3 className="sidebar-title">{title}</h3>
                    <p className="sidebar-subtitle">{subtitle}</p>
                </div>
            )}

            <nav className="sidebar-nav">
                {items.map((item, index) => (
                    <NavLink
                        key={index}
                        to={item.path}
                        end={item.exact}
                        className={({ isActive }) =>
                            `sidebar-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <span className="sidebar-link-icon">{item.icon}</span>
                        {!collapsed && <span className="sidebar-link-text">{item.label}</span>}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}
