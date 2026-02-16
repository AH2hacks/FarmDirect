import './Card.css';

export default function Card({
    children,
    title,
    subtitle,
    icon,
    variant = 'default',
    hoverable = true,
    className = '',
    onClick,
    id,
}) {
    return (
        <div
            className={`card card-${variant} ${hoverable ? 'card-hoverable' : ''} ${className}`}
            onClick={onClick}
            id={id}
        >
            {(title || icon) && (
                <div className="card-header">
                    {icon && <span className="card-icon">{icon}</span>}
                    <div>
                        {title && <h3 className="card-title">{title}</h3>}
                        {subtitle && <p className="card-subtitle">{subtitle}</p>}
                    </div>
                </div>
            )}
            <div className="card-body">
                {children}
            </div>
        </div>
    );
}
