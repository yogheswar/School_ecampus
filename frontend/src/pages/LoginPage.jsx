import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import AuthLayout from '../layouts/AuthLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';

// ---------------------------------------------------------------------------
// Password visibility toggle icon
// ---------------------------------------------------------------------------
function EyeIcon({ visible }) {
  return visible ? (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  ) : (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Form validation
// ---------------------------------------------------------------------------
function validateForm(admissionNumber, password) {
  const errors = {};
  if (!admissionNumber.trim()) {
    errors.admissionNumber = 'Admission number is required.';
  }
  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  return errors;
}

// ---------------------------------------------------------------------------
// LoginPage component
// ---------------------------------------------------------------------------
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect to the page they tried to visit, or My Profile as default
  const from = location.state?.from?.pathname || '/student/profile';

  const [formData, setFormData] = useState({
    admissionNumber: '',
    password: '',
    rememberMe: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // -------------------------------------------------------------------------
  // Handlers
  // -------------------------------------------------------------------------
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    // Clear field error on change
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Client-side validation
    const errors = validateForm(formData.admissionNumber, formData.password);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    setApiError('');
    setFieldErrors({});

    try {
      await login(
        formData.admissionNumber.trim(),
        formData.password,
        formData.rememberMe
      );
      navigate(from, { replace: true });
    } catch (err) {
      // Extract a user-friendly error message
      const errorData = err?.response?.data;
      if (errorData?.detail) {
        setApiError(errorData.detail);
      } else if (errorData?.errors) {
        // Field-level errors from the serializer
        const serverErrors = {};
        for (const [key, msgs] of Object.entries(errorData.errors)) {
          const fieldKey =
            key === 'admission_number' ? 'admissionNumber' : key;
          serverErrors[fieldKey] = Array.isArray(msgs) ? msgs[0] : msgs;
        }
        setFieldErrors(serverErrors);
      } else if (err?.message && !err?.response) {
        setApiError(
          'Unable to connect to the server. Please check your connection and try again.'
        );
      } else {
        setApiError('Login failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  return (
    <AuthLayout>
      <div className="w-full max-w-[400px] animate-fade-in-up">

        {/* ── Card header ── */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800 mb-1.5 tracking-tight">
            Sign in to your account
          </h2>
          <p className="text-sm text-slate-500 leading-relaxed">
            Use your admission number and password to access the portal.
          </p>
        </div>

        {/* ── Login card ── */}
        <div
          className="border border-white/80 rounded-lg shadow-lg shadow-slate-200/50 p-7"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.82)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
          }}
        >
          <form
            id="login-form"
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
          >
            {/* API error */}
            {apiError && <Alert type="error" message={apiError} />}

            {/* Admission Number */}
            <Input
              id="admission-number-input"
              name="admissionNumber"
              label="Admission Number"
              type="text"
              placeholder="e.g. STU2024001"
              value={formData.admissionNumber}
              onChange={handleChange}
              error={fieldErrors.admissionNumber}
              autoComplete="username"
              autoFocus
              disabled={isLoading}
            />

            {/* Password */}
            <Input
              id="password-input"
              name="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              error={fieldErrors.password}
              autoComplete="current-password"
              disabled={isLoading}
              rightElement={
                <button
                  type="button"
                  id="toggle-password-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <EyeIcon visible={showPassword} />
                </button>
              }
            />

            {/* Remember Me + Forgot Password */}
            <div className="flex items-center justify-between pt-0.5">
              <label
                htmlFor="remember-me-checkbox"
                className="flex items-center gap-2 cursor-pointer select-none"
              >
                <input
                  id="remember-me-checkbox"
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  disabled={isLoading}
                  className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs text-slate-600">Remember me</span>
              </label>

              {/* Forgot password — UI only, Module not yet implemented */}
              <button
                type="button"
                id="forgot-password-link"
                onClick={() => {
                  // TODO: Module — Forgot Password
                  // Navigate to /forgot-password when the module is implemented
                  alert(
                    'Forgot password is not yet available.\nPlease contact your administrator.'
                  );
                }}
                className="text-xs text-blue-600 hover:text-blue-700 hover:underline transition-colors"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              id="login-submit-btn"
              isLoading={isLoading}
              loadingText="Signing in..."
              className="w-full mt-1"
              size="lg"
            >
              Sign In
            </Button>
          </form>
        </div>

        {/* Footer note */}
        <p className="mt-5 text-center text-xs text-slate-400">
          Having trouble signing in?{' '}
          <span className="text-slate-500 font-medium">
            Contact your school administrator.
          </span>
        </p>
      </div>
    </AuthLayout>
  );
}
