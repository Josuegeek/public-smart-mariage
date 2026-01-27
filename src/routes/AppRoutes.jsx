import { Routes, Route } from 'react-router-dom'
import LandingPage from '../pages/LandingPage'
import LoginPage from '../pages/Auth/LoginPage'
import SignupPage from '../pages/Auth/SignupPage'
import ForgotPasswordPage from '../pages/Auth/ForgotPasswordPage'
import ResetPasswordPage from '../pages/Auth/ResetPasswordPage'
import VerifyEmailPage from '../pages/Auth/VerifyEmailPage'
import DashboardPage from '../pages/Dashboard/DashboardPage'
import EventsListPage from '../pages/Events/EventsListPage'
import EventFormPage from '../pages/Events/EventFormPage'
import EventDetailPage from '../pages/Events/EventDetailPage'
import GuestsListPage from '../pages/Guests/GuestsListPage'
import GuestFormPage from '../pages/Guests/GuestFormPage'
import AllGuestsPage from '../pages/Guests/AllGuestsPage'
import GuestbookPage from '../pages/Guests/GuestbookPage'
import AllInvitationsPage from '../pages/Invitations/AllInvitationsPage'
import InvitationsManagementPage from '../pages/Invitations/InvitationsManagementPage'
import PublicInvitationPage from '../pages/Invitation/PublicInvitationPage'
import ProtocolPage from '../pages/Protocol/ProtocolPage'
import SecurityPage from '../pages/Security/SecurityPage'
import SecurityAccessPage from '../pages/Security/SecurityAccessPage'
import SecurityMembersPage from '../pages/Security/SecurityMembersPage'
import ProtocolAccessPage from '../pages/Protocol/ProtocolAccessPage'
import ProtocolMembersPage from '../pages/Protocol/ProtocolMembersPage'
import TablesListPage from '../pages/Tables/TablesListPage'
import TableFormPage from '../pages/Tables/TableFormPage'
import MenusListPage from '../pages/Menus/MenusListPage'
import MenuCategoryFormPage from '../pages/Menus/MenuCategoryFormPage'
import MenuFormPage from '../pages/Menus/MenuFormPage'
import ProfilePage from '../pages/Profile/ProfilePage'
import PrivacyPolicyPage from '../pages/Legal/PrivacyPolicyPage'
import TermsOfServicePage from '../pages/Legal/TermsOfServicePage'
import ModelsPage from '../pages/Models/ModelsPage'
import ModelDetailPage from '../pages/Models/ModelDetailPage'
import ProtectedRoute from './ProtectedRoute'
import RoleBasedRoute from './RoleBasedRoute'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      
      {/* Routes d'authentification */}
      <Route path="/auth/login" element={<LoginPage />} />
      <Route path="/auth/signup" element={<SignupPage />} />
      <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
      <Route path="/auth/verify-email" element={<VerifyEmailPage />} />
      
      {/* Routes protégées */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      
      {/* Routes événements */}
      <Route
        path="/events"
        element={
          <ProtectedRoute>
            <EventsListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/events/new"
        element={
          <ProtectedRoute>
            <EventFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/events/:id"
        element={
          <ProtectedRoute>
            <EventDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/events/:id/edit"
        element={
          <ProtectedRoute>
            <EventFormPage />
          </ProtectedRoute>
        }
      />
      
      {/* Routes invités */}
      <Route
        path="/guests"
        element={
          <ProtectedRoute>
            <AllGuestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/events/:eventId/guests"
        element={
          <ProtectedRoute>
            <GuestsListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/events/:eventId/guests/new"
        element={
          <ProtectedRoute>
            <GuestFormPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/events/:eventId/guests/:id/edit"
        element={
          <ProtectedRoute>
            <GuestFormPage />
          </ProtectedRoute>
        }
      />
      
      {/* Route livre d'or */}
      <Route
        path="/events/:eventId/guestbook"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['organizer', 'super_admin']}>
              <GuestbookPage />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />
      
      {/* Routes invitations */}
      <Route
        path="/invitations"
        element={
          <ProtectedRoute>
            <AllInvitationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/events/:eventId/invitations"
        element={
          <ProtectedRoute>
            <InvitationsManagementPage />
          </ProtectedRoute>
        }
      />
      
      {/* Routes protocole */}
      <Route
        path="/protocol/:eventId"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['protocol', 'organizer', 'super_admin']}>
              <ProtocolPage />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/protocol/:eventId/members"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['organizer', 'super_admin']}>
              <ProtocolMembersPage />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/protocol/access/:code"
        element={<ProtocolAccessPage />}
      />
      
      {/* Routes sécurité */}
      <Route
        path="/security/:eventId"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['security', 'organizer', 'super_admin']}>
              <SecurityPage />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/security/:eventId/members"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['organizer', 'super_admin']}>
              <SecurityMembersPage />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/security/access/:code"
        element={<SecurityAccessPage />}
      />
      
      {/* Routes tables */}
      <Route
        path="/events/:eventId/tables"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['organizer', 'super_admin']}>
              <TablesListPage />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/events/:eventId/tables/new"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['organizer', 'super_admin']}>
              <TableFormPage />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/events/:eventId/tables/:id/edit"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['organizer', 'super_admin']}>
              <TableFormPage />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />
      
      {/* Routes menus */}
      <Route
        path="/events/:eventId/menus"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['organizer', 'super_admin']}>
              <MenusListPage />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/events/:eventId/menus/categories/new"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['organizer', 'super_admin']}>
              <MenuCategoryFormPage />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/events/:eventId/menus/categories/:id/edit"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['organizer', 'super_admin']}>
              <MenuCategoryFormPage />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/events/:eventId/menus/new"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['organizer', 'super_admin']}>
              <MenuFormPage />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/events/:eventId/menus/:id/edit"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['organizer', 'super_admin']}>
              <MenuFormPage />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />
      
      {/* Routes profil */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['organizer', 'super_admin']}>
              <ProfilePage />
            </RoleBasedRoute>
          </ProtectedRoute>
        }
      />
      
      {/* Routes publiques */}
      <Route path="/invitation/:token" element={<PublicInvitationPage />} />
      
      {/* Routes modèles - publiques */}
      <Route path="/models" element={<ModelsPage />} />
      <Route path="/models/:id" element={<ModelDetailPage />} />
      
      {/* Routes légales */}
      <Route path="/privacy" element={<PrivacyPolicyPage />} />
      <Route path="/terms" element={<TermsOfServicePage />} />
      
      {/* Routes protégées à ajouter progressivement */}
    </Routes>
  )
}

export default AppRoutes
