import React, { forwardRef } from 'react';

export const CFInput = forwardRef(({
  type = 'text',
  placeholder,
  label,
  error,
  icon: Icon,
  disabled = false,
  className = '',
  ...props
}, ref) => {
  return (
    <div className={`cf-input-wrapper ${className}`}>
      {label && <label className="cf-input-label">{label}</label>}
      <div className={`cf-input-container ${error ? 'has-error' : ''} ${disabled ? 'is-disabled' : ''}`}>
        {Icon && <Icon size={16} className="cf-input-icon-left" />}
        <input
          ref={ref}
          type={type}
          disabled={disabled}
          placeholder={placeholder}
          className="cf-input-field"
          {...props}
        />
      </div>
      {error && <span className="cf-input-error-msg">{error}</span>}
    </div>
  );
});

CFInput.displayName = 'CFInput';
export default CFInput;
