import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LandingPage } from '@/features/marketing/LandingPage';
import { NotFoundPage } from '@/features/marketing/NotFoundPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { DispatchPage } from '@/features/dispatch/DispatchPage';
import { CaseDetailPage } from '@/features/dispatch/CaseDetailPage';
import { HospitalsPage } from '@/features/dispatch/HospitalsPage';
import { ActivityPage } from '@/features/dispatch/ActivityPage';
import { HospitalPage } from '@/features/hospital/HospitalPage';
import { AmbulancePage } from '@/features/ambulance/AmbulancePage';
import { FamilyPage } from '@/features/family/FamilyPage';
import { MobilePreviewPage } from '@/features/mobile/MobilePreviewPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/demo" element={<Navigate to="/demo/dispatch" replace />} />
        <Route path="/demo/dispatch" element={<DispatchPage />} />
        <Route path="/demo/cases/:caseId" element={<CaseDetailPage />} />
        <Route path="/demo/hospitals" element={<HospitalsPage />} />
        <Route path="/demo/hospital" element={<HospitalPage />} />
        <Route path="/demo/ambulance" element={<AmbulancePage />} />
        <Route path="/demo/family/:caseId" element={<FamilyPage />} />
        <Route path="/demo/mobile" element={<MobilePreviewPage />} />
        <Route path="/demo/activity" element={<ActivityPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
