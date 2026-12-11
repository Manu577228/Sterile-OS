/*
 *  ╔══════════════════════════════════════════════════════════════════╗
 *  ║                                                                  ║
 *  ║   ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗                         ║
 *  ║   ████╗ ████║██╔══██╗████╗  ██║██║   ██║                         ║
 *  ║   ██╔████╔██║███████║██╔██╗ ██║██║   ██║                         ║
 *  ║   ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║                         ║
 *  ║   ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝                         ║
 *  ║   ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝                          ║
 *  ║                                                                  ║
 *  ║                    PERSONAL PORTFOLIO                            ║
 *  ║                    Designed & Developed                          ║
 *  ║                                                                  ║
 *  ╠══════════════════════════════════════════════════════════════════╣
 *  ║                                                                  ║
 *  ║  AUTHOR    : Manu Bharadwaj                                      ║
 *  ║  GITHUB    : https://github.com/Manu577228                       ║
 *  ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj        ║
 *  ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/        ║
 *  ║                                                                  ║
 *  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
 *  ║                                                                  ║
 *  ╚══════════════════════════════════════════════════════════════════╝
 */

import ProtectedRoute from '../components/auth/ProtectedRoute';
import LoginPage from '../pages/auth/LoginPage';

import { lazy, Suspense } from 'react';

import { Routes, Route, Navigate } from 'react-router';

import WorkspaceLayout from '@/layouts/WorkspaceLayout';

const Overview = lazy(() => import('@/pages/overview/Overview'));

const CommandCenter = lazy(() => import('@/pages/command-center/CommandCenter'));

const AnatomyPage = lazy(() => import('@/pages/anatomy/AnatomyPage'));

const OperatingRoomPage = lazy(() => import('@/pages/operating-room/OperatingRoomPage'));

const ImplantLedgerPage = lazy(() => import('../pages/implants/ImplantLedgerPage'));

const CommunicationsPage = lazy(() => import('../pages/communications/CommunicationsPage'));

const TeamDispatchPage = lazy(() => import('../pages/dispatch/TeamDispatchPage'));

const VoicePlaygroundPage = lazy(() => import('../pages/voice/VoicePlaygroundPage'));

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
          <Route index element={<Overview />} />

          <Route path="command-center" element={<CommandCenter />} />

          <Route path="voice-playground" element={<VoicePlaygroundPage />} />

          <Route path="anatomy" element={<AnatomyPage />} />
          <Route path="implants" element={<ImplantLedgerPage />} />
          <Route path="dispatch" element={<TeamDispatchPage />} />
          <Route path="communications" element={<CommunicationsPage />} />

          <Route path="operating-room" element={<OperatingRoomPage />} />

          

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
