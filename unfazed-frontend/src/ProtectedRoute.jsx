
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

export default function ProtectedRoute({
  children,
  allowedRole = "client",
}) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  // Check authentication
  if (!isAuthenticated) {
    const loginPath =
      allowedRole === "therapist"
        ? "/therapist/login"
        : allowedRole === "admin"
        ? "/admin/login"
        : "/sign-in";

    return (
      <Navigate
        to={loginPath}
        state={{ from: location }}
        replace
      />
    );
  }

  // Check user role
  if (user?.role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  // Check therapist approval status
  if (
    allowedRole === "therapist" &&
    user?.accountStatus !== "active"
  ) {
    return <Navigate to="/therapist/login" replace />;
  }

  return children;
}
