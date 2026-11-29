
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";

import { useEffect } from "react";

import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";

import Home from "./pages/marketing/Home";
import OurCare from "./pages/marketing/OurCare";
import HowItWorks from "./pages/marketing/HowItWorks";
import Therapists from "./pages/marketing/Therapists";
import Pricing from "./pages/marketing/Pricing";
import Resources from "./pages/marketing/Resources";
import FAQ from "./pages/marketing/FAQ";
import SignIn from "./pages/marketing/SignIn";
import Register from "./pages/auth/Register";
import FindTherapist from "./pages/marketing/FindTherapist";
import TherapistPublicProfile from "./pages/marketing/TherapistPublicProfile";

import TherapistLogin from "./pages/auth/TherapistLogin";
import TherapistRegister from "./pages/auth/TherapistRegister";

import ClientPortal from "./pages/client/ClientPortal";
import BookingPage from "./pages/client/BookingPage";

import ProtectedRoute from "./ProtectedRoute";

import TherapistLayout from "./components/therapist/TherapistLayout";
import TherapistDashboard from "./pages/therapist/Dashboard";
import TherapistClients from "./pages/therapist/Clients";
import TherapistSchedule from "./pages/therapist/Schedule";
import TherapistNotes from "./pages/therapist/Notes";
import TherapistPayments from "./pages/therapist/Payments";
import TherapistPackages from "./pages/therapist/Packages";
import TherapistMessages from "./pages/therapist/Messages";
import TherapistNotifications from "./pages/therapist/Notifications";
import ProfileSettings from "./pages/therapist/ProfileSettings";
import TherapistIntake from "./pages/therapist/TherapistIntake";
import Subscription from "./pages/therapist/Subscription";
import Analytics from "./pages/therapist/Analytics";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./components/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import TherapistRequests from "./pages/admin/TherapistRequests";
import TherapistApplication from "./pages/admin/TherapistApplication";
import ApprovedTherapists from "./pages/admin/ApprovedTherapists";
import AdminClients from "./pages/admin/AdminClients";
import AdminProfile from "./pages/admin/AdminProfile";

import "./App.css";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function AppLayout() {
  const { pathname } = useLocation();

  const therapistPortalPaths = [
    "/therapist/dashboard",
    "/therapist/clients",
    "/therapist/schedule",
    "/therapist/messages",
    "/therapist/notifications",
    "/therapist/notes",
    "/therapist/payments",
    "/therapist/packages",
    "/therapist/profile",
    "/therapist/intake",
    "/therapist/subscription",
    "/therapist/analytics",
  ];

  const isTherapistPortal = therapistPortalPaths.some(
    (path) =>
      pathname === path || pathname.startsWith(`${path}/`)
  );

  const isTherapistAuth =
    pathname === "/therapist/login" ||
    pathname === "/therapist/register";

  const isPortal =
    pathname.startsWith("/client") ||
    pathname.startsWith("/admin") ||
    isTherapistPortal ||
    isTherapistAuth;

  return (
    <div className="app">
      {!isPortal && <Navbar />}

      <main className="app-main">
        <Routes>
          {/* Marketing Pages */}
          <Route path="/" element={<Home />} />
          <Route path="/our-care" element={<OurCare />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/therapists" element={<Therapists />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/register" element={<Register />} />
          <Route path="/find-therapist" element={<FindTherapist />} />

          {/* Public Therapist Profile */}
          <Route
            path="/therapist/:slug"
            element={<TherapistPublicProfile />}
          />

          {/* Therapist Authentication */}
          <Route
            path="/therapist/login"
            element={<TherapistLogin />}
          />
          <Route
            path="/therapist/register"
            element={<TherapistRegister />}
          />

          {/* Client Dashboard */}
          <Route
            path="/client/dashboard"
            element={
              <ProtectedRoute allowedRole="client">
                <ClientPortal />
              </ProtectedRoute>
            }
          />

          {/* Client Appointment Booking */}
          <Route
            path="/client/book"
            element={
              <ProtectedRoute allowedRole="client">
                <BookingPage />
              </ProtectedRoute>
            }
          />

          {/* Therapist Portal */}
          <Route
            path="/therapist"
            element={
              <ProtectedRoute allowedRole="therapist">
                <TherapistLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<TherapistDashboard />} />
            <Route path="clients" element={<TherapistClients />} />
            <Route path="schedule" element={<TherapistSchedule />} />
            <Route path="messages" element={<TherapistMessages />} />
            <Route path="notifications" element={<TherapistNotifications />} />
            <Route path="notes" element={<TherapistNotes />} />
            <Route path="payments" element={<TherapistPayments />} />
            <Route path="packages" element={<TherapistPackages />} />
            <Route path="profile" element={<ProfileSettings />} />
            <Route path="intake" element={<TherapistIntake />} />
            <Route path="subscription" element={<Subscription />} />
            <Route path="analytics" element={<Analytics />} />
          </Route>

          {/* Admin Login */}
          <Route
            path="/admin/login"
            element={<AdminLogin />}
          />

          {/* Admin Dashboard */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route
              path="therapist-requests"
              element={<TherapistRequests />}
            />
            <Route
              path="therapists/:id"
              element={<TherapistApplication />}
            />
            <Route
              path="approved-therapists"
              element={<ApprovedTherapists />}
            />
            <Route path="clients" element={<AdminClients />} />
            <Route path="profile" element={<AdminProfile />} />
          </Route>

          {/* 404 Page */}
          <Route
            path="*"
            element={
              <section className="container not-found">
                <h1>Page not found</h1>
                <p>
                  The page you're looking for has moved or doesn't exist.
                </p>
                <Link to="/" className="btn btn-primary">
                  Back to home
                </Link>
              </section>
            }
          />
        </Routes>
      </main>

      {!isPortal && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppLayout />
    </BrowserRouter>
  );
  
}
