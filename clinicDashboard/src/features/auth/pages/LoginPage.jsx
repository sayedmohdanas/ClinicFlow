import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Hospital, Mail, Lock, Zap, ArrowLeft, Shield } from 'lucide-react';
import { setCredentials } from '../authSlice';
import { useLazyVerifyClinicQuery, useLoginMutation, useForgotPasswordMutation } from '../authApi';
import CFInput from '../../../components/atoms/CFInput';
import CFButton from '../../../components/atoms/CFButton';

// Step 1 Schema: Verify Clinic Code
const clinicSchema = z.object({
  clinicCode: z.string().min(2, 'Clinic code must be at least 2 characters').max(30, 'Clinic code is too long'),
});

// Step 2 Schema: User login credentials
const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

// Forgot Password Schema
const forgotSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

// System Permissions mapping (Atomic/Granular permissions list)
const ROLE_PERMISSIONS = {
  ROOT: ['superadmin.all'],
  DOCTOR: [
    'patients.view', 'patients.create', 'patients.update', 'patients.delete',
    'medical.view', 'medical.create', 'medical.update',
    'inventory.view', 'inventory.create', 'inventory.update',
    'lab.view', 'lab.create',
    'billing.view', 'billing.create', 'billing.approve',
    'staff.view', 'staff.create',
    'roles.view',
    'reports.view',
    'queue.call', 'queue.add',
    'settings.view', 'settings.update'
  ],
  PHARMACIST: ['inventory.view', 'inventory.update', 'billing.view'],
  RECEPTIONIST: [
    'patients.view', 'patients.create', 'patients.update',
    'queue.add', 'billing.view', 'billing.create',
    'reports.view'
  ]
};

export const LoginPage = () => {
  const [step, setStep] = useState('verify'); // 'verify' | 'login' | 'forgot'
  const [clinicInfo, setClinicInfo] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // API triggers
  const [verifyClinic, { isLoading: isVerifying }] = useLazyVerifyClinicQuery();
  const [login, { isLoading: isLoggingIn }] = useLoginMutation();
  const [forgotPassword, { isLoading: isSendingForgot }] = useForgotPasswordMutation();

  // Form setups
  const { register: registerClinicCode, handleSubmit: handleClinicSubmit, formState: { errors: clinicErrors } } = useForm({
    resolver: zodResolver(clinicSchema),
  });

  const { register: registerCreds, handleSubmit: handleLoginSubmit, setValue: setCredsValue, formState: { errors: loginErrors } } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const { register: registerForgot, handleSubmit: handleForgotSubmit, formState: { errors: forgotErrors } } = useForm({
    resolver: zodResolver(forgotSchema),
  });

  // Verify Clinic Code
  const onVerifyClinic = async (data) => {
    try {
      const code = data.clinicCode.toLowerCase().trim();
      const verified = await verifyClinic(code).unwrap();
      setClinicInfo(verified);
      setStep('login');
    } catch (err) {
      alert(err.message || 'Verification failed. Clinic code does not exist.');
    }
  };

  // Perform Authentication
  const onLogin = async (data) => {
    try {
      const code = clinicInfo.clinic_code;
      let token, userResponse, permissions;

      if (code === 'root') {
        // Super Admin special login flow
        if (data.email.toLowerCase() === 'root@clinic.com') {
          token = 'dev_token:superadmin:SuperAdmin:root@clinic.com:ROOT:root:clinicflow_main';
          userResponse = { name: 'Super Admin', email: 'root@clinic.com', role: 'ROOT' };
          permissions = ROLE_PERMISSIONS.ROOT;
        } else {
          alert('Invalid root email.');
          return;
        }
      } else {
        // Clinic user login flow
        const res = await login({
          email: data.email,
          password: data.password,
          clinicCode: code,
        }).unwrap();

        token = res.data.token;
        userResponse = res.data.user;

        // If ROOT role is returned for a tenant clinic, grant them full Clinic Admin / Doctor permissions
        if (userResponse.role === 'ROOT') {
          permissions = ROLE_PERMISSIONS.DOCTOR;
        } else {
          permissions = ROLE_PERMISSIONS[userResponse.role] || [];
        }
      }

      // Sync variables to Redux and LocalStorage
      dispatch(setCredentials({
        token,
        user: userResponse,
        permissions,
        clinic: clinicInfo,
      }));

      // Route based on dynamic permissions list
      if (permissions.includes('superadmin.all')) {
        navigate('/superadmin');
      } else {
        navigate('/app');
      }
    } catch (err) {
      alert(err.data?.message || 'Login failed. Please check credentials.');
    }
  };

  // Forgot password dispatch
  const onForgot = async (data) => {
    try {
      const code = clinicInfo.clinic_code;
      const res = await forgotPassword({
        email: data.email,
        clinicCode: code,
      }).unwrap();

      if (res.success) {
        if (res.data?.emailSent) {
          alert(`Your temporary password has been successfully emailed to: ${data.email}`);
        } else {
          alert(`Password reset successfully in database!\n\nTemporary Password (Dev mode):\n${res.data?.tempPass}`);
        }
        setStep('login');
      }
    } catch (err) {
      alert(err.data?.message || 'Failed to recover password. Please check the email address.');
    }
  };

  // Quick Login utility (Mock mappings for development sandbox)
  const handleQuickLogin = (role) => {
    const code = clinicInfo.clinic_code;
    if (code === 'root') {
      setCredsValue('email', 'root@clinic.com');
      setCredsValue('password', 'admin123');
    } else {
      const lower = role.toLowerCase();
      setCredsValue('email', `${lower}@clinic.com`);
      setCredsValue('password', 'admin123'); // seeds always use admin123 by default
    }
  };

  // Generate dynamic banner details for left side
  const leftBannerDetails = clinicInfo ? {
    logo: clinicInfo.logo || clinicInfo.name[0].toUpperCase(),
    name: clinicInfo.name,
    sub: `${clinicInfo.city || 'Chhattisgarh'}, ${clinicInfo.state || 'Dhamtari'} | Affiliation: ${clinicInfo.license_number || 'Medical Board Affiliated'}`
  } : {
    logo: 'C',
    name: 'ClinicFlow System',
    sub: 'SaaS Clinic Management Suite | Enterprise Multi-Tenant database isolation & queue dispensers.'
  };

  return (
    <div className="login-container">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="login-card-split"
      >
        {/* Left Side: Layout Banner (matching school sign-in reference) */}
        <div className="login-left-banner">
          <div className="login-logo-box">
            {clinicInfo && clinicInfo.clinic_code !== 'root' ? (
              <span style={{ fontSize: '32px', fontWeight: 800, color: 'var(--primary)' }}>
                {leftBannerDetails.logo}
              </span>
            ) : (
              <Shield size={36} style={{ color: 'var(--primary)' }} />
            )}
          </div>

          <div className="login-banner-info">
            <h1 className="login-banner-title">{leftBannerDetails.name}</h1>
            <p className="login-banner-sub">{leftBannerDetails.sub}</p>
          </div>

          <div className="login-banner-footer">
            <span>ClinicFlow Master</span>
            <span>Tech Partner</span>
          </div>
        </div>

        {/* Right Side: Interactive Login Form */}
        <div className="login-right-form">
          <AnimatePresence mode="wait">
            {step === 'verify' ? (
              <motion.div
                key="verify-step"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="step-container"
              >
                <div style={{ textAlign: 'left', marginBottom: '24px' }}>
                  <h2 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px' }}>Welcome back!</h2>
                  <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '14px' }}>
                    Please identify your clinic code to continue.
                  </p>
                </div>

                <form onSubmit={handleClinicSubmit(onVerifyClinic)} className="login-form" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <CFInput
                    {...registerClinicCode('clinicCode')}
                    label="Clinic Code"
                    placeholder="e.g. familytest, clinic0"
                    icon={Hospital}
                    error={clinicErrors.clinicCode?.message}
                  />
                  <CFButton type="submit" variant="primary" isLoading={isVerifying} style={{ width: '100%', marginTop: '10px' }}>
                    Verify Clinic
                  </CFButton>
                </form>
              </motion.div>
            ) : step === 'login' ? (
              <motion.div
                key="login-step"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="step-container"
              >
                <div className="login-header-row" style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginBottom: '24px' }}>
                  <button
                    type="button"
                    onClick={() => setStep('verify')}
                    className="back-btn"
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '13px' }}
                  >
                    <ArrowLeft size={16} /> Back
                  </button>
                </div>

                <div style={{ textAlign: 'left', marginBottom: '24px' }}>
                  <h2 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px' }}>Sign In</h2>
                  <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '14px' }}>
                    Enter credentials to access {clinicInfo.name}.
                  </p>
                </div>

                <form onSubmit={handleLoginSubmit(onLogin)} className="login-form" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <CFInput
                    {...registerCreds('email')}
                    type="email"
                    label="Email Address"
                    placeholder="name@clinic.com"
                    icon={Mail}
                    error={loginErrors.email?.message}
                  />
                  <CFInput
                    {...registerCreds('password')}
                    type="password"
                    label="Password"
                    placeholder="••••••••"
                    icon={Lock}
                    error={loginErrors.password?.message}
                  />

                  {/* Remember Me and Forgot Password row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', marginTop: '4px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                      <input type="checkbox" style={{ accentColor: 'var(--primary)' }} />
                      <span>Remember Me</span>
                    </label>
                    <button 
                      type="button" 
                      onClick={(e) => { e.preventDefault(); setStep('forgot'); }} 
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--primary)', fontWeight: 600, fontSize: '13px' }}
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <CFButton type="submit" variant="primary" isLoading={isLoggingIn} style={{ width: '100%', marginTop: '16px', height: '42px' }}>
                    Sign In
                  </CFButton>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="forgot-step"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="step-container"
              >
                <div className="login-header-row" style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginBottom: '24px' }}>
                  <button
                    type="button"
                    onClick={() => setStep('login')}
                    className="back-btn"
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '13px' }}
                  >
                    <ArrowLeft size={16} /> Back
                  </button>
                </div>

                <div style={{ textAlign: 'left', marginBottom: '24px' }}>
                  <h2 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px' }}>Reset Password</h2>
                  <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '14px' }}>
                    Please enter your email to receive your password securely.
                  </p>
                </div>

                <form onSubmit={handleForgotSubmit(onForgot)} className="login-form" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <CFInput
                    {...registerForgot('email')}
                    type="email"
                    label="Email Address"
                    placeholder="za@yopmail.com"
                    icon={Mail}
                    error={forgotErrors.email?.message}
                  />

                  <CFButton type="submit" variant="primary" isLoading={isSendingForgot} style={{ width: '100%', marginTop: '16px', height: '42px' }}>
                    Send Password
                  </CFButton>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
