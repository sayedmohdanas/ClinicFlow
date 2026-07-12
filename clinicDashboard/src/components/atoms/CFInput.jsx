import React, { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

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
  const [showPassword, setShowPassword] = useState(false);
  
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;

  return (
    <div className={`cf-input-wrapper ${className}`}>
      {label && <label className="cf-input-label">{label}</label>}
      <div className={`cf-input-container ${error ? 'has-error' : ''} ${disabled ? 'is-disabled' : ''}`}>
        {Icon && <Icon size={16} className="cf-input-icon-left" />}
        <input
          ref={ref}
          type={inputType}
          disabled={disabled}
          placeholder={placeholder}
          className="cf-input-field"
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              padding: '0 4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
            title={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && <span className="cf-input-error-msg">{error}</span>}
    </div>
  );
});

CFInput.displayName = 'CFInput';
export default CFInput;
