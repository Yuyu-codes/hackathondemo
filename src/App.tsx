import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { DemoProvider } from './store/DemoContext'
import CampaignCalendar from './pages/CampaignCalendar'
import DataDashboard from './pages/DataDashboard'
import KnowledgeBase from './pages/KnowledgeBase'
import MatrixWorkshop from './pages/MatrixWorkshop'
import AccountDashboard from './pages/AccountDashboard'
import PlatformAccounts from './pages/PlatformAccounts'
import TrendRadar from './pages/TrendRadar'

export default function App() {
  return (
    <DemoProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/knowledge" replace />} />
          <Route path="knowledge" element={<KnowledgeBase />} />
          <Route path="trends" element={<TrendRadar />} />
          <Route path="matrix" element={<MatrixWorkshop />} />
          <Route path="accounts" element={<PlatformAccounts />} />
          <Route path="accounts/:accountId/dashboard" element={<AccountDashboard />} />
          <Route path="calendar" element={<CampaignCalendar />} />
          <Route path="dashboard" element={<DataDashboard />} />
        </Route>
      </Routes>
    </DemoProvider>
  )
}
