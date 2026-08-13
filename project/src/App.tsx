import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './lib/auth';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import LearningJourney from './pages/LearningJourney';
import LevelDetails from './pages/LevelDetails';
import PracticePage from './pages/PracticePage';
import DsaPage from './pages/DsaPage';
import DsaResources from './pages/DsaResources';
import CoreSubjects from './pages/CoreSubjects';
import SystemDesign from './pages/SystemDesign';
import ResourceLibrary from './pages/ResourceLibrary';
import Assessments from './pages/Assessments';
import MockInterviews from './pages/MockInterviews';
import AIChat from './pages/AIChat';
import Profile from './pages/Profile';
import ExtensionSync from './pages/ExtensionSync';
import LoadingScreen from './components/LoadingScreen';

function ProtectedRoutes() {
  const { session, profile, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!session) return <AuthPage />;
  if (!profile) return <LoadingScreen />;

  // Check if onboarding is complete
  const needsOnboarding = profile.self_declared_level === 'Beginner' &&
    profile.assessment_score === 0 &&
    profile.confidence === 0;

  return (
    <Routes>
      <Route path="/onboarding" element={needsOnboarding ? <Onboarding /> : <Navigate to="/dashboard" />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/journey" element={<LearningJourney />} />
        <Route path="/level/:levelId" element={<LevelDetails />} />
        <Route path="/practice/:type" element={<PracticePage />} />
        <Route path="/dsa" element={<DsaPage />} />
        <Route path="/dsa/resources" element={<DsaResources />} />
        <Route path="/core" element={<CoreSubjects />} />
        <Route path="/system-design" element={<SystemDesign />} />
        <Route path="/resources/:category" element={<ResourceLibrary />} />
        <Route path="/assessments" element={<Assessments />} />
        <Route path="/interviews" element={<MockInterviews />} />
        <Route path="/ai-chat" element={<AIChat />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/extension" element={<ExtensionSync />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/*" element={<ProtectedRoutes />} />
    </Routes>
  );
}
