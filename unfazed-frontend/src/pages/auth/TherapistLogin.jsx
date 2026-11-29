
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import "./TherapistLogin.css";

function TherapistLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axiosInstance.post(
        "/auth/therapist/login",
        { email, password }
      );

      login(response.data.user, response.data.token);
      navigate("/therapist/dashboard");
    } catch (error) {
      const message = error.response?.data?.message;
      const rejectionReason =
        error.response?.data?.rejectionReason;

      if (rejectionReason) {
        setError(`${message} Reason: ${rejectionReason}`);
      } else {
        setError(
          message || "Therapist login failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="therapist-login-page">
      <div className="therapist-login-container">
        <section className="therapist-login-welcome">
          <div className="therapist-login-welcome-content">
            <Link to="/" className="therapist-login-logo">
              UNFAZED.
            </Link>

            <div className="therapist-login-divider" />

            <span className="therapist-login-label">
              THERAPIST PORTAL
            </span>

            <h1>
              Welcome back to Unfazed.
            </h1>

            <p>
              Your work helps people feel heard, understood,
              and supported. Sign in to continue making a
              difference in people's lives.
            </p>

            <div className="therapist-login-welcome-bottom">
              <span className="therapist-login-dot" />
              <span>Care with purpose. Connect with compassion.</span>
            </div>
          </div>
        </section>

        <section className="therapist-login-form-section">
          <div className="therapist-login-card">
            <span className="therapist-login-form-label">
              THERAPIST PORTAL
            </span>

            <h1>Welcome Back</h1>

            <p className="therapist-login-subtitle">
              Sign in to access your therapist dashboard.
            </p>

            <form onSubmit={handleSubmit}>
              <label htmlFor="therapist-login-email">
                Email Address
              </label>

              <input
                id="therapist-login-email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />

              <label htmlFor="therapist-login-password">
                Password
              </label>

              <div className="therapist-login-password-wrapper">
                <input
                  id="therapist-login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="therapist-login-password-toggle"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="1.8"
                      strokeLinecap="round" strokeLinejoin="round"
                      aria-hidden="true">
                      <path d="M3 3l18 18" />
                      <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                      <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.1-2.3 3.1" />
                      <path d="M6.2 6.2C3.8 7.6 2.2 10 1.5 12c1 2.5 4.5 7 10.5 7 1.3 0 2.5-.3 3.6-.7" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="1.8"
                      strokeLinecap="round" strokeLinejoin="round"
                      aria-hidden="true">
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              {error && (
                <p className="therapist-login-error" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <p className="therapist-login-register-link">
              Don't have a therapist account?{" "}
              <Link to="/therapist/register">
                Create Account
              </Link>
            </p>

            <p className="therapist-login-register-link">
              Are you a client?{" "}
              <Link to="/sign-in">Client Login</Link>
            </p>

            <p className="therapist-login-protected">
              Your therapist account access is protected.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default TherapistLogin;
