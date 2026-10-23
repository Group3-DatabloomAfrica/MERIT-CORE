
import "./App.css";
import { Routes, Route } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";

import LandingPage from "./pages/LandingPage";
import HowItWorks from "./pages/HowItWorks";
import ContactUs from "./pages/ContactUs";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

import StudentDashboard from "./pages/StudentDashboard";
import Opportunities from "./pages/Opportunities";
import Saved from "./pages/Saved";
import OpportunityDetails from "./pages/OpportunityDetails";
import Applications from "./pages/Applications";
import Reminders from "./pages/Reminders";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";

import ProviderDashboard from "./pages/ProviderDashboard";
import ProviderOpportunities from "./pages/ProviderOpportunities";
import CreateOpportunity from "./pages/CreateOpportunity";
import ProviderApplications from "./pages/ProviderApplications";
import ProviderProfile from "./pages/ProviderProfile";

import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminProviders from "./pages/AdminProviders";
import AdminOpportunities from "./pages/AdminOpportunities";
import UniversityDashboard from "./pages/UniversityDashboard";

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

      {/* Member pages */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={["member", "student", "graduate"]}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/opportunities"
        element={
          <ProtectedRoute>
            <Opportunities />
          </ProtectedRoute>
        }
      />
      <Route
        path="/opportunities/:id"
        element={
          <ProtectedRoute>
            <OpportunityDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/saved"
        element={
          <ProtectedRoute allowedRoles={["member", "student", "graduate"]}>
            <Saved />
          </ProtectedRoute>
        }
      />
      <Route
        path="/applications"
        element={
          <ProtectedRoute allowedRoles={["member", "student", "graduate"]}>
            <Applications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reminders"
        element={
          <ProtectedRoute allowedRoles={["member", "student", "graduate"]}>
            <Reminders />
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
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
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
      <Route
        path="/provider/applications"
        element={
          <ProtectedRoute allowedRoles={["hiring_partner", "employer", "company_admin"]}>
            <ProviderApplications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/provider/create-opportunity"
        element={
          <ProtectedRoute allowedRoles={["hiring_partner", "employer", "company_admin"]}>
            <CreateOpportunity />
          </ProtectedRoute>
        }
      />
      <Route
        path="/provider/opportunities"
        element={
          <ProtectedRoute allowedRoles={["hiring_partner", "employer", "company_admin"]}>
            <ProviderOpportunities />
          </ProtectedRoute>
        }
      />

      {/* University Admin / Institutional Verifier pages */}
      <Route
        path="/university"
        element={
          <ProtectedRoute allowedRoles={["university_admin", "platform_admin"]}>
            <UniversityDashboard />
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
