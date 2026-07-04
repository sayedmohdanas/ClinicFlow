import React from 'react';

export const CFButton = ({
  children,
  type = 'button',
  variant = 'primary',
  isLoading = false,
  disabled = false,
  icon: Icon,
  onClick,
  style,
  className = '',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      style={style}
      className={`cf-btn cf-btn-${variant} ${isLoading ? 'is-loading' : ''} ${className}`}
      {...props}
    >
      {isLoading && (
        <span className="cf-btn-spinner" />
      )}
      {!isLoading && Icon && <Icon size={16} className="cf-btn-icon" />}
      <span className="cf-btn-content">{children}</span>
    </button>
  );
};

export default CFButton;
