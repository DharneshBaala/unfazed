
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import "./Register.css";

function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axiosInstance.post(
        "/auth/client/register",
        formData
      );

      login(response.data.user, response.data.token);

      navigate("/client/dashboard", {
        state: { isFirstLogin: true },
      });
    } catch (error) {
      const errorCode = error.response?.data?.code;

      if (errorCode === "CLIENT_LIMIT_REACHED") {
        setError(
          "This therapist has reached the client limit for their current subscription plan. Please contact the therapist."
        );
      } else {
        setError(
          error.response?.data?.message ||
            "Registration failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">

      {/* LEFT WELCOME PANEL */}
      <div className="register-welcome">
        <div className="register-welcome-content">
          <span className="register-welcome-label">
            WELCOME TO UNFAZED
          </span>

          <h1>
            Your journey to
            <br />
            a healthier mind
            <br />
            starts here.
          </h1>

          <p>
            Taking care of your mental well-being is a
            meaningful step towards a better life.
            We're here to support you along the way.
          </p>

          <div className="register-welcome-divider"></div>

          <h3>A space where you can feel heard.</h3>

          <p className="register-welcome-bottom">
            Connect with qualified therapists, explore
            personalised care, and move forward at
            your own pace.
          </p>

          <span className="register-welcome-footer">
            YOUR JOURNEY. YOUR PACE. YOUR UNFAZED.
          </span>
        </div>
      </div>

      {/* RIGHT REGISTRATION FORM */}
      <div className="register-form-section">
        <div className="register-card">
          <span className="register-form-label">
            GET STARTED
          </span>

          <h2>Create Your Account</h2>

          <p className="register-subtitle">
            Join Unfazed and take the first step towards
            your well-being.
          </p>

          <form onSubmit={handleSubmit} autoComplete="off">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              name="email"
              autoComplete="new-email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Password</label>

            <div className="register-password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                required
              />

              <button
                type="button"
                className="register-password-toggle"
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
              <p className="register-error">{error}</p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="register-login-link">
            Already have an account?{" "}
            <Link to="/sign-in">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
