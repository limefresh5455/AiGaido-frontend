import { Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import AdminLayout from './layouts/AdminLayout';
import Dashboard from './pages/Dashboard';
import AdminProfile from './pages/AdminProfile';
import UserProfile from './pages/UserProfile';
import UploadPlace from './pages/UploadPlace';
import PaymentRequests from './pages/PaymentRequests';
import ReferralActivities from './pages/ReferralActivities';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ProtectedRoute from './components/ProtectedRoute';
import { ROUTES } from './constants';

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
        <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />

        <Route
          path={ROUTES.DASHBOARD}
          element={
            <ProtectedRoute>
              <AdminLayout>
                <Dashboard />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.PAYMENT_REQUESTS}
          element={
            <ProtectedRoute>
              <AdminLayout>
                <PaymentRequests />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.UPLOAD_PLACE}
          element={
            <ProtectedRoute>
              <AdminLayout>
                <UploadPlace />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.REFERRAL_ACTIVITIES}
          element={
            <ProtectedRoute>
              <AdminLayout>
                <ReferralActivities />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.PROFILE}
          element={
            <ProtectedRoute>
              <AdminLayout>
                <AdminProfile />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path={ROUTES.USER_PROFILE}
          element={
            <ProtectedRoute>
              <AdminLayout>
                <UserProfile />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      </Routes>
    </MotionConfig>
  );
}

export default App;
