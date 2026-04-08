import { Navigate } from "react-router-dom";

/**
 * PrivateRoute — wraps a component and redirects to "/" if the user
 * is not authenticated (no token or role in localStorage).
 *
 * Usage:
 *   <Route path="/dashboard" element={<PrivateRoute roles={["admin"]}><Dashboard /></PrivateRoute>} />
 *
 * If `roles` is provided, only users with a matching role are allowed.
 * If `roles` is omitted, any authenticated user is allowed.
 */
export default function PrivateRoute({ children, roles }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token || !role) {
    return <Navigate to="/" replace />;
  }

  if (roles && !roles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
