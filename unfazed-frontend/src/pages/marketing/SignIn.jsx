
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import "./SignIn.css";

export default function SignIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [data, setData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Message passed from the Therapists page
  const bookingMessage = location.state?.message;

  const onChange = (e) => {
    setData({
      ...data,
      [e.target.name]: e.target.value,
    });
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!data.email.includes("@")) {
      return setError("Enter a valid email address.");
    }

    if (data.password.length < 6) {
      return setError("Password must be at least 6 characters.");
    }

    try {
      setError("");
      setLoading(true);

      const response = await axiosInstance.post(
        "/auth/client/login",
        {
          email: data.email,
          password: data.password,
        }
      );

      const { user, token } = response.data;

      if (user.role !== "client") {
        setError("Please use the correct login portal.");
        return;
      }

      login(user, token);

      // Redirect to the requested booking page after login
      const redirectTo = location.state?.redirectTo;
      const requestedPage = location.state?.from;

      if (
        redirectTo &&
        redirectTo.startsWith("/client/book")
      ) {
        navigate(redirectTo, { replace: true });
      } else if (
        requestedPage?.pathname === "/client/book"
      ) {
        navigate(
          requestedPage.pathname + requestedPage.search,
          { replace: true }
        );
      } else {
        navigate("/client/dashboard", { replace: true });
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Login failed. Please check your email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="signin-page">
      <div className="signin-container">
        {/* Left Side */}
        <div className="signin-copy">
          <span className="signin-eyebrow">
            WELCOME TO UNFAZED
          </span>

          <h1>
            Your journey
            <br />
            towards a better
            <br />
            <span>you continues.</span>
          </h1>

          <p className="signin-description">
            Sign in to your Unfazed portal to manage your sessions,
            connect with your therapist, and continue your mental
            wellness journey.
          </p>

          <div className="signin-benefits">
            <div className="signin-benefit">
              <span className="benefit-icon">✓</span>
              <span>Your personal wellness space</span>
            </div>

            <div className="signin-benefit">
              <span className="benefit-icon">✓</span>
              <span>Manage your sessions easily</span>
            </div>

            <div className="signin-benefit">
              <span className="benefit-icon">✓</span>
              <span>Stay connected with your therapist</span>
            </div>
          </div>
        </div>

        {/* Client Sign In Form */}
        <form
          className="signin-card"
          onSubmit={onSubmit}
          noValidate
        >
          <h2>Welcome back!</h2>

          <p className="signin-subtitle">
            Enter your details to access your account.
          </p>

          {/* Booking login message */}
          {bookingMessage && (
            <p
              className="signin-booking-message"
              role="status"
            >
              {bookingMessage}
            </p>
          )}

          <div className="signin-field">
            <label htmlFor="email">Email address</label>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={data.email}
              onChange={onChange}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="signin-field">
            <label htmlFor="password">Password</label>

            <div className="signin-password-wrapper">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={data.password}
                onChange={onChange}
                placeholder="Enter your password"
                required
              />

              <button
                type="button"
                className="signin-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="signin-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="signin-submit"
            disabled={loading}
          >
            {loading
              ? "Signing in..."
              : "Sign in to your account"}

            {!loading && <span>→</span>}
          </button>

          <div className="signin-foot-slot">
            <p className="signin-foot">
              New to Unfazed?{" "}
              <Link to="/register" state={location.state}>
                Create Account
              </Link>
            </p>
          </div>

          <div className="signin-card-bottom">
            <span>UNFAZED</span>
            <span>Your wellbeing matters.</span>
          </div>
        </form>
      </div>
    </section>
  );
}
