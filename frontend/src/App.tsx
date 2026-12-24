import { BrowserRouter, Route, Routes } from 'react-router-dom'
import ConfirmProvider from './components/ConfirmProvider'
import Layout from './components/Layout'
import RequireAuth from './components/RequireAuth'
import { AuthProvider } from './context/AuthContext'
import CampaignDetail from './pages/CampaignDetail'
import CampaignForm from './pages/CampaignForm'
import Applicants from './pages/Applicants'
import Discover from './pages/Discover'
import Landing from './pages/Landing'
import Login from './pages/Login'
import MyApplications from './pages/MyApplications'
import MyCampaigns from './pages/MyCampaigns'
import NotFound from './pages/NotFound'
import Notifications from './pages/Notifications'
import ProfileEdit from './pages/ProfileEdit'
import PublicProfile from './pages/PublicProfile'
import Register from './pages/Register'
import TeamWorkspace from './pages/TeamWorkspace'

export default function App() {
  return (
    <AuthProvider>
      <ConfirmProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Landing />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
              <Route path="campaigns" element={<Discover />} />
              <Route path="campaigns/:id" element={<CampaignDetail />} />
              <Route element={<RequireAuth />}>
                <Route path="profile/edit" element={<ProfileEdit />} />
                <Route path="users/:id" element={<PublicProfile />} />
                <Route path="campaigns/new" element={<CampaignForm />} />
                <Route path="campaigns/:id/edit" element={<CampaignForm />} />
                <Route path="me/campaigns" element={<MyCampaigns />} />
                <Route path="me/applications" element={<MyApplications />} />
                <Route path="campaigns/:id/applicants" element={<Applicants />} />
                <Route path="campaigns/:id/team" element={<TeamWorkspace />} />
                <Route path="notifications" element={<Notifications />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ConfirmProvider>
    </AuthProvider>
  )
}
