import ProtectedRoute from '../components/auth/ProtectedRoute';
import LoginPage from '../pages/auth/LoginPage';

import { lazy, Suspense } from 'react';

import { Routes, Route, Navigate, useLocation } from 'react-router';

import WorkspaceLayout from '@/layouts/WorkspaceLayout';

import DevelopmentPage from '@/pages/shared/DevelopmentPage';
import { navigationItems } from '@/config/navigation';

const Overview = lazy(() => import('@/pages/overview/Overview'));

const CommandCenter = lazy(() => import('@/pages/command-center/CommandCenter'));

const DesignSystem = lazy(() => import('@/pages/design-system/DesignSystem'));

const AnatomyPage = lazy(() => import('@/pages/anatomy/AnatomyPage'));

const OperatingRoomPage = lazy(() => import('@/pages/operating-room/OperatingRoomPage'));

function LegacyRedirect() {
  const location = useLocation();

  const showDesignSystem = new URLSearchParams(location.search).has('design-system');

  if (showDesignSystem) {
    return <Navigate to="/design-system" replace />;
  }

  return <Overview />;
}

const ImplantLedgerPage = lazy(() => import('../pages/implants/ImplantLedgerPage'));

const TeamDispatchPage = lazy(() => import('../pages/dispatch/TeamDispatchPage'));

const CommunicationsPage = lazy(() => import('../pages/communications/CommunicationsPage'));

const VoicePlaygroundPage = lazy(() => import('../pages/voice/VoicePlaygroundPage'));

const implemented = new Set([
  '/voice-playground',
  '/communications',
  '/implants',
  '/dispatch',
  '/operating-room',
  '/',
  '/command-center',
  '/anatomy',
  '/design-system',
]);

export default function AppRouter() {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          className="flex min-h-screen items-center justify-center bg-background font-mono text-xs text-muted-foreground"
        >
          Loading workspace...
        </div>
      }
    >
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <ProtectedRoute>
              <WorkspaceLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<LegacyRedirect />} />

          <Route path="command-center" element={<CommandCenter />} />

          <Route path="voice-playground" element={<VoicePlaygroundPage />} />

          <Route path="design-system" element={<DesignSystem />} />

          <Route path="anatomy" element={<AnatomyPage />} />
          <Route path="implants" element={<ImplantLedgerPage />} />
          <Route path="dispatch" element={<TeamDispatchPage />} />
          <Route path="communications" element={<CommunicationsPage />} />

          <Route path="operating-room" element={<OperatingRoomPage />} />

          {navigationItems
            .filter((item) => !implemented.has(item.path))
            .map((item) => (
              <Route
                key={item.path}
                path={item.path.slice(1)}
                element={<DevelopmentPage title={item.title} />}
              />
            ))}

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
