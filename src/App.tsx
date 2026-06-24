
import { useStore } from './store/useStore';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { Notification } from './components/ui/Notification';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { AssessmentPage } from './pages/AssessmentPage';
import { FraudPage } from './pages/FraudPage';
import { ModelsPage } from './pages/ModelsPage';
import { AuditPage } from './pages/AuditPage';
import { UsersPage } from './pages/UsersPage';
import { LiveTicker } from './components/ui/LiveTicker';

const PAGE_COMPONENTS = {
  dashboard:  <DashboardPage />,
  assessment: <AssessmentPage />,
  fraud:      <FraudPage />,
  models:     <ModelsPage />,
  audit:      <AuditPage />,
  users:      <UsersPage />,
};

export default function App() {
  const { isAuthenticated, currentPage, sidebarOpen } = useStore();

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <Notification />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 flex">
      <Sidebar />

      {/* Main content */}
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <TopBar />
        <main className="flex-1 overflow-auto pb-8">
          {PAGE_COMPONENTS[currentPage as keyof typeof PAGE_COMPONENTS] ?? <DashboardPage />}
        </main>
      </div>

      <Notification />
      <LiveTicker />
    </div>
  );
}
