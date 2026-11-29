
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import "./AdminLogin.css";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.post(
        "/admin/login",
        formData
      );

      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("role", "admin");

      navigate("/admin/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-container">

        {/* LEFT BRANDING PANEL */}
        <section className="admin-login-left">
          <div className="admin-left-content">
            <div className="admin-brand-logo">
              UNFAZED<span>.</span>
            </div>

            <div className="admin-brand-divider"></div>

            <p className="admin-left-label">
              ADMINISTRATION PORTAL
            </p>

            <h1>
              Welcome to
              <br />
              <span>Unfazed.</span>
            </h1>

            <p className="admin-left-description">
              Manage your platform, support your therapists,
              and help create a better mental wellness
              experience for everyone.
            </p>

            <div className="admin-left-footer">
              <span className="admin-status-dot"></span>
              Secure Admin Access
            </div>
          </div>

          <div className="admin-decoration admin-decoration-one"></div>
          <div className="admin-decoration admin-decoration-two"></div>
        </section>

        {/* RIGHT LOGIN PANEL */}
        <section className="admin-login-right">
          <div className="admin-login-form-container">

            <div className="admin-login-heading">
              <span>ADMIN PORTAL</span>
              <h2>Admin Login</h2>
              <p>
                Sign in to access your administration dashboard.
              </p>
            </div>

            {error && (
              <div className="admin-login-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="admin-form-group">
                <label htmlFor="email">Email Address</label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Enter admin email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="password">Password</label>

                <div className="admin-password-wrapper">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter admin password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    className="admin-password-toggle"
                    onClick={() =>
                      setShowPassword((prev) => !prev)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? "🙈" : "👁"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="admin-login-submit"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <p className="admin-login-security">
              Your administration access is protected.
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}
