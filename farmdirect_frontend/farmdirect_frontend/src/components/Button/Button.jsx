import './Button.css';

export default function Button({
    children,
    variant = 'primary',
    size = 'md',
    icon,
    onClick,
    type = 'button',
    disabled = false,
    fullWidth = false,
    className = '',
    id,
}) {
    return (
        <button
            type={type}
            className={`btn btn-${variant} btn-${size} ${fullWidth ? 'btn-full' : ''} ${className}`}
            onClick={onClick}
            disabled={disabled}
            id={id}
        >
            {icon && <span className="btn-icon">{icon}</span>}
            {children}
        </button>
    );
}
