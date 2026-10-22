import { Navigate, useLocation } from "react-router-dom";
import { getAuthToken, getCurrentUser } from "./api";

/**
 * Route guard component for authenticated and role-restricted routes.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @param {string[]} [props.allowedRoles] - Optional list of permitted user roles
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const location = useLocation();
  const token = getAuthToken();
  const user = getCurrentUser();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const rawRole = user?.role || "member";
    // Normalize aliases so 'member' matches 'student' or 'graduate', 'hiring_partner' matches 'employer', etc.
    const normalizedUserRole =
      rawRole === "student" || rawRole === "graduate" ? "member" :
      rawRole === "employer" || rawRole === "company_admin" ? "hiring_partner" :
      rawRole;

    const normalizedAllowedRoles = allowedRoles.flatMap((role) => {
      if (role === "member") return ["member", "student", "graduate"];
      if (role === "hiring_partner") return ["hiring_partner", "employer", "company_admin"];
      return [role];
    });

    if (!normalizedAllowedRoles.includes(rawRole) && !normalizedAllowedRoles.includes(normalizedUserRole)) {
      // Redirect based on actual persona to prevent access loops
      if (normalizedUserRole === "platform_admin") {
        return <Navigate to="/admin" replace />;
      }
      if (normalizedUserRole === "hiring_partner") {
        return <Navigate to="/provider" replace />;
      }
      if (normalizedUserRole === "university_admin") {
        return <Navigate to="/university" replace />;
      }
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
}
