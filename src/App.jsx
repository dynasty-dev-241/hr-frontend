import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
// import { AUTH_CHANGED } from './lib/authEvents';
import { AuthProvider } from './context/AuthContext';
import { AUTH_CHANGED, notifyAuthChanged } from './lib/authEvents';
import AuthedTemplateGallery from './pages/AuthedTemplateGallery';
import CVBuilderPage from './pages/CVBuilderPage';
import MainLayout from './components/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import OverviewPage from './pages/OverviewPage';
import JobsPage from './pages/JobsPage';
import LandingPage from "./pages/LandingPage";
import DemoCv from "../src/components/DemoCv";
import DemoBrowseJobs from "../src/components/DemoBrowseJobs";
import DemoLogin from "../src/components/DemoLogin";
import PublicTemplateGallery from "../src/components/PublicTemplateGallery"
import BecomeAnEmployer from './pages/BecomeAnEmployer';
import EmployerPortal from './pages/Employer/EmployerPortal';
import EmployerApplicantsPage from './pages/Employer/EmployerApplicantsPage';
import CreateJobPage from './pages/Employer/CreateJob';
import CVEditor from './pages/CVEditor';
import EditJobPage from './pages/Employer/EditJobPage';
import NotFound from './pages/NotFound';
import PublicRoute from './components/PublicRouter';
import PlatformJobsPage from './pages/PlatformJobsPage';
import WishlistPage from './pages/Wishlist';
import EmployerAnalytics from './pages/Employer/EmployerAnalytics';
import EmployerVerificationForm from './pages/Employer/EmployerVerification/EmployerVerificationForm';
import EmployerVerificationStatus from './pages/Employer/EmployerVerification/EmployerVerificationStatus';
// import AdminDashboard from './pages/Admin/AdminDashboard';
// import AdminRoute from './components/Admin/AdminRoute';
import AdminDashboard2 from './pages/Admin/AdminDashboard2';
import EmployerRoute from './pages/Employer/EmployerRoute';
import EmployerVerificationPayment from './pages/Employer/EmployerVerification/EmployerVerificationPayment';
// import Testing from './components/Testing';
import PricingPage from './components/Pricing/PricingPage';
import SubscriptionPaymentCallback from './pages/SubscriptionPayment/SubscriptionPaymentCallback';
import SubscriptionPage from './pages/Subscription/SubscriptionPage';
import PaymentsPage from './pages/Payments/PaymentsPage';

import {
  savePostLoginRedirect,
  clearPostLoginRedirect,
  getPostLoginRedirect,
} from './lib/postLoginRedirect';

// const AUTH_CHANGED = "hrnexus:auth-changed";

// const notifyAuthChanged = () => {
//   window.dispatchEvent(new Event(AUTH_CHANGED));
// };


function LoginRoute({ isAuthenticated, handleLogin }) {
  const [params] = useSearchParams();
  const redirectParam = params.get('redirect');

  // Remember the destination (survives the Google OAuth round trip).
  // No param means a normal login, so clear any stale value.
  useEffect(() => {
    if (redirectParam) savePostLoginRedirect(redirectParam);
    else clearPostLoginRedirect();
  }, [redirectParam]);

  // Clear it once login has succeeded
  useEffect(() => {
    if (isAuthenticated) clearPostLoginRedirect();
  }, [isAuthenticated]);

  if (isAuthenticated) {
    return <Navigate to={getPostLoginRedirect(redirectParam)} replace />;
  }
  return <LoginPage handleLogin={handleLogin} />;
}


export default function App() {
  // Check for existing token upon initial component mount
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem('authToken');
  });

  const [loading, setLoading] = useState(true);

  // Initialize the user state using values already saved in localStorage if they exist
  const [user, setUser] = useState(() => {
    const savedName = localStorage.getItem('userName');
    return {
      name: savedName || "User",
      role: "Job Seeker"
    };
  });

  // useEffect(() => {
  //   loadUserFromToken();
  //   window.addEventListener('storage', loadUserFromToken);
  //   window.addEventListener(AUTH_CHANGED, loadUserFromToken);
  //   return () => {
  //     window.removeEventListener('storage', loadUserFromToken);
  //     window.removeEventListener(AUTH_CHANGED, loadUserFromToken);
  //   };
  // }, []);

  // useEffect(() => {
  //   const handleAuthChange = () => {
  //     loadUserFromToken();
  //   };

  //   loadUserFromToken();

  //   window.addEventListener("storage", handleAuthChange);
  //   window.addEventListener(AUTH_CHANGED, handleAuthChange);

  //   return () => {
  //     window.removeEventListener("storage", handleAuthChange);
  //     window.removeEventListener(AUTH_CHANGED, handleAuthChange);
  //   };
  // }, [loadUserFromToken]);

  useEffect(() => {
    const syncFromStorage = () => {
      const token = localStorage.getItem('authToken');
      const name = localStorage.getItem('userName');

      setIsAuthenticated(!!token);
      setUser((prev) => ({ ...prev, name: name || "User" }));
    };

    window.addEventListener("storage", syncFromStorage);
    window.addEventListener(AUTH_CHANGED, syncFromStorage);

    return () => {
      window.removeEventListener("storage", syncFromStorage);
      window.removeEventListener(AUTH_CHANGED, syncFromStorage);
    };
  }, []);

  useEffect(() => {
    // PATH 1: Handle Google OAuth Redirect values coming via the URL string
    const params = new URLSearchParams(window.location.search);
    const tokenFromUrl = params.get('token');
    const nameFromUrl = params.get('name'); // Make sure your backend appends &name=... to the redirect URL

    if (tokenFromUrl) {
      localStorage.setItem('authToken', tokenFromUrl);

      if (nameFromUrl) {
        // Decode URI characters (like converting %20 back into a space)
        const decodedName = decodeURIComponent(nameFromUrl);
        localStorage.setItem('userName', decodedName);
        setUser({ name: decodedName, role: "Employee" });
      }

      setIsAuthenticated(true);
      notifyAuthChanged();

      // Clear address bar completely for security
      // was window.history.replaceState({}, document.title, "/dashboard");

      const target = getPostLoginRedirect(null);
      clearPostLoginRedirect();
      window.history.replaceState({}, document.title, target);
    }

    setLoading(false);
  }, []);

  // PATH 2: A callback function passed to standard username/password logins
  const handleSuccessLogin = (token, name) => {
    localStorage.setItem('authToken', token);
    localStorage.setItem('userName', name);

    setUser({ name: name, role: "Employee" });
    setIsAuthenticated(true);

    notifyAuthChanged();
  };

  // PATH 3: Global Logout Cleaner
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userName');
    notifyAuthChanged();

    setUser({ name: "User", role: "Employee" });
    setIsAuthenticated(false);
  };

  if (loading) {
    return <div className="h-screen w-screen bg-zinc-950 flex items-center justify-center text-white">Loading...</div>;
  }

  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* PUBLIC ROUTES */}
          <Route path="/" element={<PublicRoute isAuthenticated={isAuthenticated}> <LandingPage /> </PublicRoute>} />
          {/* <Route
            path="/login"
            element={
              !isAuthenticated ? (
                <LoginPage handleLogin={handleSuccessLogin} />
              ) : (
                <Navigate to="/dashboard" replace />
              )
            }
          /> */}
          <Route
            path="/login"
            element={<LoginRoute isAuthenticated={isAuthenticated} handleLogin={handleSuccessLogin} />}
          />
          {/* <Route path="test" element={<Testing />} /> */}


          {/* DEMO & PUBLIC PAGES */}
          {/* <Route path="/" element={<LandingPage />} /> */}
          <Route path="/demo-create-cv" element={<DemoCv />} />
          <Route path="/demo-browse-jobs" element={<DemoBrowseJobs />} />
          <Route path="/demo-login" element={<DemoLogin />} />
          <Route path="/templates" element={<PublicTemplateGallery />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route
            path="/subscription/payment/callback"
            element={
              <ProtectedRoute isAuthenticated={isAuthenticated}>
                <SubscriptionPaymentCallback />
              </ProtectedRoute>
            }
          />
          {/* <Route path="platform-jobs" element={<PlatformJobsPage />} /> */}
          {/* <Route
              path="/test-admin"
              element={
                  <AdminDashboard2 />
              }
            /> */}
          {/* <Route path="jobs" element={<JobsPage />} /> */}
          {/* <Route path="/become-employer" element={<BecomeAnEmployer />} /> */}
          {/* <Route path="/employer" element={<EmployerPortal />} /> */}
          {/* <Route path="/employer" element={<PublicEmployerPortalRoute isAuthenticated={isAuthenticated}> < EmployerPortal /> </PublicEmployerPortalRoute> } />
        <Route path="/employer/create-job" element={< CreateJobPage />} />
        <Route path="employer/edit-job/:jobId" element={<EditJobPage />} /> */}
          {/* <Route path="/employer/analytics" element={<EmployerAnalytics />} /> */}
          <Route
            path="/employer/analytics"
            element={
              <ProtectedRoute>
                <EmployerRoute>
                  <EmployerAnalytics />
                </EmployerRoute>
              </ProtectedRoute>
            }
          />
          {/* PROTECTED EMPLOYER ROUTES */}
          <Route
            path="/employer"
            element={
              <ProtectedRoute isAuthenticated={isAuthenticated}>
                <EmployerRoute>
                  <EmployerPortal />
                </EmployerRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/employer/create-job"
            element={
              <ProtectedRoute>
                <EmployerRoute>
                  <CreateJobPage />
                </EmployerRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/employer/edit-job/:jobId"
            element={
              <ProtectedRoute>
                <EmployerRoute>
                  <EditJobPage />
                </EmployerRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/employer/applicants/:jobId"
            element={
              <ProtectedRoute>
                <EmployerRoute>
                  <EmployerApplicantsPage />
                </EmployerRoute>
              </ProtectedRoute>
            }
          />

          {/* <Route
            path="/employer/analytics"
            element={
              <ProtectedRoute isAuthenticated={isAuthenticated}>
                <EmployerAnalytics />
              </ProtectedRoute>
            }
          /> */}

          {/* PROTECTED USER DASHBOARD ROUTES */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute isAuthenticated={isAuthenticated}>
                <MainLayout user={user} handleLogout={handleLogout} />
                {/* <AuthedTemplateGallery path="/my-templates" /> */}
              </ProtectedRoute>
            }
          >
            <Route index element={<OverviewPage />} />
            <Route path="cv-builder" element={<CVBuilderPage />} />
            <Route path="cv/editor" element={<CVEditor />} />
            <Route path="jobs" element={<JobsPage />} />
            <Route path="platform-jobs" element={<PlatformJobsPage />} />
            <Route path="available-templates" element={<AuthedTemplateGallery />} />
            <Route path="become-employer" element={<BecomeAnEmployer />} />
            <Route path="become-employer/pay" element={<EmployerVerificationPayment />} />
            <Route path="become-employer/verify" element={<EmployerVerificationForm />} />
            <Route path="become-employer/status" element={<EmployerVerificationStatus />} />
            <Route path="wishlist" element={<WishlistPage />} />
            <Route path="subscription" element={<SubscriptionPage />} />
            <Route path="payments" element={<PaymentsPage />} />
          </Route>

          {/* PROTECTED ADMIN ROUTES */}
          <Route
            path="/admin"
            element={
              // <AdminRoute isAuthenticated={isAuthenticated}>
              <AdminDashboard2 />
              // </AdminRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}