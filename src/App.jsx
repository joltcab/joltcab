import './App.css'
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import VisualEditAgent from '@/lib/VisualEditAgent'
import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { setupIframeMessaging } from './lib/iframe-messaging';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { I18nProvider } from '@/components/i18n/useTranslation';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import RoadsideAssistance from './pages/RoadsideAssistance';
import CorporateUsers from './pages/CorporateUsers';
import CorporateFutureRequests from './pages/CorporateFutureRequests';
import CorporatePayments from './pages/CorporatePayments';
import CorporateTrips from './pages/CorporateTrips';
import CorporateTripMap from './pages/CorporateTripMap';
import ReportsDashboard from './pages/ReportsDashboard';
import LandlordConsole from './pages/LandlordConsole';
import TenantSignup from './pages/TenantSignup';
import Billing from './pages/Billing';
import BecomeRepresentative from './pages/BecomeRepresentative';
import RepresentativeDashboard from './pages/RepresentativeDashboard';
import DispatcherMarketplace from './pages/DispatcherMarketplace';
import Terms from './pages/Terms';
import RepVerification from './pages/RepVerification';
import VerificationAgent from './pages/VerificationAgent';
import SystemAudit from './pages/SystemAudit';
import TenantSettings from './pages/TenantSettings';
import TenantSupportConsole from './pages/TenantSupportConsole';
import SupportAgent from './pages/SupportAgent';
import DriverSupport from './pages/DriverSupport';
import IncidentTestRunner from './pages/IncidentTestRunner';
import SupportDashboard from './pages/SupportDashboard';
import DocumentVerificationSystem from './pages/DocumentVerificationSystem';
import Notifications from './pages/Notifications';
import WeeklyReports from './pages/WeeklyReports';
import DriverAccess from './pages/DriverAccess';
import AdminAccessPlans from './pages/AdminAccessPlans';
import DriverCommunity from './pages/DriverCommunity';
import DriverPayouts from './pages/DriverPayouts';
import AdminDriverPayouts from './pages/AdminDriverPayouts';
import CarrierRegister from './pages/CarrierRegister';
import CarrierPortal from './pages/CarrierPortal';
import AdminCarriers from './pages/AdminCarriers';
import AdminCrm from './pages/AdminCrm';
import AdminInbox from './pages/AdminInbox';
import AdminMonthlyTaxReport from './pages/AdminMonthlyTaxReport';

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

setupIframeMessaging();

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, isAuthenticated, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <LayoutWrapper currentPageName={mainPageKey}>
      <Routes>
        <Route path="/" element={<MainPage />} />
        {Object.entries(Pages).map(([path, Page]) => (
          <Route key={path} path={`/${path}`} element={<Page />} />
        ))}
        <Route path="/RoadsideAssistance" element={<RoadsideAssistance />} />
        <Route path="/CorporateUsers" element={<CorporateUsers />} />
        <Route path="/CorporateFutureRequests" element={<CorporateFutureRequests />} />
        <Route path="/CorporatePayments" element={<CorporatePayments />} />
        <Route path="/CorporateTrips" element={<CorporateTrips />} />
        <Route path="/CorporateTripMap" element={<CorporateTripMap />} />
        <Route path="/ReportsDashboard" element={<ReportsDashboard />} />
        <Route path="/LandlordConsole" element={<LandlordConsole />} />
        <Route path="/TenantSignup" element={<TenantSignup />} />
        <Route path="/Billing" element={<Billing />} />
        <Route path="/BecomeRepresentative" element={<BecomeRepresentative />} />
        <Route path="/RepresentativeDashboard" element={<RepresentativeDashboard />} />
        <Route path="/DispatcherMarketplace" element={<DispatcherMarketplace />} />
        <Route path="/Terms" element={<Terms />} />
        <Route path="/RepVerification" element={<RepVerification />} />
        <Route path="/VerificationAgent" element={<VerificationAgent />} />
        <Route path="/SystemAudit" element={<SystemAudit />} />
        <Route path="/TenantSettings" element={<TenantSettings />} />
        <Route path="/TenantSupportConsole" element={<TenantSupportConsole />} />
        <Route path="/SupportAgent" element={<SupportAgent />} />
        <Route path="/DriverSupport" element={<DriverSupport />} />
        <Route path="/IncidentTestRunner" element={<IncidentTestRunner />} />
        <Route path="/SupportDashboard" element={<SupportDashboard />} />
        <Route path="/DocumentVerificationSystem" element={<DocumentVerificationSystem />} />
        <Route path="/Notifications" element={<Notifications />} />
        <Route path="/WeeklyReports" element={<WeeklyReports />} />
        <Route path="/DriverAccess" element={<DriverAccess />} />
        <Route path="/AdminAccessPlans" element={<AdminAccessPlans />} />
        <Route path="/DriverCommunity" element={<DriverCommunity />} />
        <Route path="/DriverPayouts" element={<DriverPayouts />} />
        <Route path="/AdminDriverPayouts" element={<AdminDriverPayouts />} />
        <Route path="/CarrierRegister" element={<CarrierRegister />} />
        <Route path="/CarrierPortal" element={<CarrierPortal />} />
        <Route path="/AdminCarriers" element={<AdminCarriers />} />
        <Route path="/AdminCrm" element={<AdminCrm />} />
        <Route path="/AdminInbox" element={<AdminInbox />} />
        <Route path="/AdminMonthlyTaxReport" element={<AdminMonthlyTaxReport />} />
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </LayoutWrapper>
  );
};


function App() {

  return (
    <AuthProvider>
      <ThemeProvider>
      <I18nProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <NavigationTracker />
            <AuthenticatedApp />
          </Router>
          <Toaster />
          <VisualEditAgent />
        </QueryClientProvider>
      </I18nProvider>
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App