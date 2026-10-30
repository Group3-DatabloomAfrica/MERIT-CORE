
import "./App.css";
import { Routes, Route, Navigate } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";

import LandingPage from "./pages/LandingPage";
import HowItWorks from "./pages/HowItWorks";
import ContactUs from "./pages/ContactUs";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import PresignupSurvey from "./pages/PresignupSurvey";
import ProfileSetup from "./pages/ProfileSetup";

import StudentDashboard from "./pages/StudentDashboard";
import Notifications from "./pages/Notifications";
import SkillGap from "./pages/SkillGap";
import PassportPublic from "./pages/PassportPublic";

import ProviderDashboard from "./pages/ProviderDashboard";
import ProviderProfile from "./pages/ProviderProfile";

import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminProviders from "./pages/AdminProviders";
import AdminOpportunities from "./pages/AdminOpportunities";

import ProtectedRoute from "./lib/ProtectedRoute";

function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <Routes>
        {/* Public pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/how-it-works" element={<HowItWorks />} />
      <Route path="/contact" element={<ContactUs />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/get-started" element={<PresignupSurvey />} />

      {/* Member pages */}
      <Route
        path="/profile-setup"
        element={
          <ProtectedRoute allowedRoles={["member", "student", "graduate"]}>
            <ProfileSetup />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={["member", "student", "graduate"]}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/skill-gap"
        element={
          <ProtectedRoute allowedRoles={["member", "student", "graduate"]}>
            <SkillGap />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <Navigate to="/dashboard" replace />
        }
      />

      {/* Public passport view (no auth) */}
      <Route
        path="/passport/:slug"
        element={<PassportPublic />}
      />

      {/* Hiring Partner / Employer pages */}
      <Route
        path="/provider"
        element={
          <ProtectedRoute allowedRoles={["hiring_partner", "employer", "company_admin"]}>
            <ProviderDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/provider/profile"
        element={
          <ProtectedRoute allowedRoles={["hiring_partner", "employer", "company_admin"]}>
            <ProviderProfile />
          </ProtectedRoute>
        }
      />

      {/* Platform Admin pages */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["platform_admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={["platform_admin"]}>
            <AdminUsers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/providers"
        element={
          <ProtectedRoute allowedRoles={["platform_admin"]}>
            <AdminProviders />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/opportunities"
        element={
          <ProtectedRoute allowedRoles={["platform_admin"]}>
            <AdminOpportunities />
          </ProtectedRoute>
        }
      />
      </Routes>
    </GoogleOAuthProvider>
  );
}

export default App;
