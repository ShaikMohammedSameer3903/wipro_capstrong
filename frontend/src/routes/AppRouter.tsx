import { Route, Routes } from 'react-router-dom';
import { PublicLayout } from '../components/layout/PublicLayout';
import {
  AgentEnquiriesPage,
  AgentOverviewPage,
  AgentProfilePage,
} from '../pages/agent/AgentDashboardPages';
import {
  AgentAvailabilityPage,
  AgentVisitsPage,
} from '../pages/agent/AgentVisitsPages';
import AddPropertyPage from '../pages/agent/AddPropertyPage';
import EditPropertyPage from '../pages/agent/EditPropertyPage';
import MyPropertiesPage from '../pages/agent/MyPropertiesPage';
import {
  ComparedPropertiesPage,
  CustomerOverviewPage,
  CustomerProfilePage,
  MyEnquiriesPage,
  SavedPropertiesPage,
} from '../pages/customer/CustomerDashboardPages';
import { CustomerVisitsPage } from '../pages/customer/CustomerVisitsPage';
import {
  AgentNotificationsPage,
  CustomerNotificationsPage,
} from '../pages/shared/NotificationsPage';
import {
  AdminAgentsPage,
  AdminOverviewPage,
  AdminUsersPage,
} from '../pages/admin/AdminOverviewAndUsersPages';
import {
  AdminApprovalsPage,
  AdminCategoriesPage,
  AdminPropertiesPage,
} from '../pages/admin/AdminPropertiesAndCategoriesPages';
import {
  AdminAuditLogsPage,
  AdminEnquiriesPage,
  AdminReportsPage,
  AdminSettingsPage,
  AdminVisitsPage,
} from '../pages/admin/AdminOperationsAndSettingsPages';
import AuthPortalPage from '../pages/auth/AuthPortalPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import LoginPage from '../pages/auth/LoginPage';
import OAuthCallbackPage from '../pages/auth/OAuthCallbackPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';
import VerifyEmailPage from '../pages/auth/VerifyEmailPage';
import HomePage from '../pages/public/HomePage';
import NotFoundPage from '../pages/public/NotFoundPage';
import PropertyDetailsPage from '../pages/public/PropertyDetailsPage';
import PropertySearchPage from '../pages/public/PropertySearchPage';
import {
  AboutPage,
  AgentsPage,
  ContactPage,
  PrivacyPolicyPage,
  TermsPage,
} from '../pages/public/PublicInfoPages';

import { ProtectedRoute } from './ProtectedRoute';

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<PropertySearchPage />} />
        <Route
          path="/buy"
          element={
            <PropertySearchPage
              defaultTransactionType="BUY"
              pageTitle="Properties for Sale in Vijayawada"
            />
          }
        />
        <Route
          path="/rent"
          element={
            <PropertySearchPage
              defaultTransactionType="RENT"
              pageTitle="Properties for Rent in Vijayawada"
            />
          }
        />
        <Route path="/properties/:id" element={<PropertyDetailsPage />} />
        <Route path="/agents" element={<AgentsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/oauth/callback" element={<OAuthCallbackPage />} />

        <Route element={<ProtectedRoute allowedRoles={['CUSTOMER', 'AGENT', 'ADMIN']} />}>
          <Route path="/customer/dashboard" element={<CustomerOverviewPage />} />
          <Route path="/customer/profile" element={<CustomerProfilePage />} />
          <Route path="/customer/saved" element={<SavedPropertiesPage />} />
          <Route path="/customer/compare" element={<ComparedPropertiesPage />} />
          <Route path="/customer/enquiries" element={<MyEnquiriesPage />} />
          <Route path="/customer/visits" element={<CustomerVisitsPage />} />
          <Route path="/customer/notifications" element={<CustomerNotificationsPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['AGENT', 'ADMIN']} />}>
          <Route path="/agent/dashboard" element={<AgentOverviewPage />} />
          <Route path="/agent/properties" element={<MyPropertiesPage />} />
          <Route path="/agent/properties/new" element={<AddPropertyPage />} />
          <Route path="/agent/properties/:id/edit" element={<EditPropertyPage />} />
          <Route path="/agent/enquiries" element={<AgentEnquiriesPage />} />
          <Route path="/agent/visits" element={<AgentVisitsPage />} />
          <Route path="/agent/availability" element={<AgentAvailabilityPage />} />
          <Route path="/agent/notifications" element={<AgentNotificationsPage />} />
          <Route path="/agent/profile" element={<AgentProfilePage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin/dashboard" element={<AdminOverviewPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/agents" element={<AdminAgentsPage />} />
          <Route path="/admin/properties" element={<AdminPropertiesPage />} />
          <Route path="/admin/approvals" element={<AdminApprovalsPage />} />
          <Route path="/admin/enquiries" element={<AdminEnquiriesPage />} />
          <Route path="/admin/visits" element={<AdminVisitsPage />} />
          <Route path="/admin/categories" element={<AdminCategoriesPage />} />
          <Route path="/admin/reports" element={<AdminReportsPage />} />
          <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
          <Route path="/admin/settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>

      <Route path="/auth" element={<AuthPortalPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
