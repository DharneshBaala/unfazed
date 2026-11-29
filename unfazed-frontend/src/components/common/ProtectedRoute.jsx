
import { Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

function ProtectedRoute({ children, allowedRole }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/sign-in" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    const correctDashboard =
      user.role === "client"
        ? "/client/dashboard"
        : user.role === "therapist"
          ? "/therapist/dashboard"
          : "/sign-in";

    return <Navigate to={correctDashboard} replace />;
  }

  return children;
}

export default ProtectedRoute;
