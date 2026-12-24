import React, { lazy, Suspense, useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useAuth } from '../../context/AuthContext';

const SchoolControlCenterView = lazy(() => import('../views/SchoolControlCenterView').then((module) => ({
  default: module.SchoolControlCenterView,
})));
const TeacherDashboardView = lazy(() => import('../views/TeacherDashboardView').then((module) => ({
  default: module.TeacherDashboardView,
})));
const PeopleStudentsView = lazy(() => import('../views/PeopleStudentsView').then((module) => ({
  default: module.PeopleStudentsView,
})));
const AcademicsView = lazy(() => import('../views/AcademicsView').then((module) => ({
  default: module.AcademicsView,
})));
const AttendanceEngineView = lazy(() => import('../views/AttendanceEngineView').then((module) => ({
  default: module.AttendanceEngineView,
})));
const VisitorManagementView = lazy(() => import('../views/VisitorManagementView').then((module) => ({
  default: module.VisitorManagementView,
})));
const StudentReleaseView = lazy(() => import('../views/StudentReleaseView').then((module) => ({
  default: module.StudentReleaseView,
})));
const IncidentsSafeguardingView = lazy(() => import('../views/IncidentsSafeguardingView').then((module) => ({
  default: module.IncidentsSafeguardingView,
})));
const FeesFinanceView = lazy(() => import('../views/FeesFinanceView').then((module) => ({
  default: module.FeesFinanceView,
})));
const ProcurementStoresView = lazy(() => import('../views/ProcurementStoresView').then((module) => ({
  default: module.ProcurementStoresView,
})));
const AssetsView = lazy(() => import('../views/AssetsView').then((module) => ({
  default: module.AssetsView,
})));
const HealthTransportView = lazy(() => import('../views/HealthTransportView').then((module) => ({
  default: module.HealthTransportView,
})));
const WorkflowsView = lazy(() => import('../views/WorkflowsView').then((module) => ({
  default: module.WorkflowsView,
})));
const ComplianceGovernanceView = lazy(() => import('../views/ComplianceGovernanceView').then((module) => ({
  default: module.ComplianceGovernanceView,
})));
const AuditTrailView = lazy(() => import('../views/AuditTrailView').then((module) => ({
  default: module.AuditTrailView,
})));
const ParentPortalView = lazy(() => import('../views/ParentPortalView').then((module) => ({
  default: module.ParentPortalView,
})));
const StudentPerformanceView = lazy(() => import('../views/StudentPerformanceView').then((module) => ({
  default: module.StudentPerformanceView,
})));
const SchoolMessagesView = lazy(() => import('../views/SchoolMessagesView').then((module) => ({
  default: module.SchoolMessagesView,
})));
const UserManagementView = lazy(() => import('../views/UserManagementView').then((module) => ({
  default: module.UserManagementView,
})));

interface AppShellProps {
  onNavigateLanding?: () => void;
  initialView?: string;
}

export const AppShell: React.FC<AppShellProps> = ({ onNavigateLanding, initialView }) => {
  const { activeRole, activePortal, setActivePortal } = useAuth();
  
  const getInitialDefaultView = () => {
    if (activeRole === 'PARENT') return 'parent_portal';
    if (initialView) return initialView;
    if (activePortal === 'teachers' || activeRole === 'CLASS_TEACHER') return 'teacher_dashboard';
    if (activePortal === 'parents') return 'parent_portal';
    if (activePortal === 'peoples') return 'students';
    if (activePortal === 'utility') return 'procurement';
    return 'control_center';
  };

  const [currentView, setCurrentView] = useState<string>(getInitialDefaultView);

  // Sync initial view and active portal
  useEffect(() => {
    if (initialView) {
      setCurrentView(initialView);
      if (['parent_portal', 'parent_academics', 'parent_financials', 'parent_messages'].includes(initialView)) {
        if (activePortal !== 'parents') setActivePortal('parents');
      } else if (initialView === 'teacher_dashboard') {
        if (activePortal !== 'teachers') setActivePortal('teachers');
      }
    }
  }, [initialView, activePortal, setActivePortal]);

  // Keep activePortal in sync when currentView changes
  useEffect(() => {
    if (['parent_portal', 'parent_academics', 'parent_financials', 'parent_messages'].includes(currentView)) {
      if (activePortal !== 'parents') {
        setActivePortal('parents');
      }
    }
  }, [currentView, activePortal, setActivePortal]);

  // Automatically sync view when portal changes from sidebar
  useEffect(() => {
    if (activeRole === 'PARENT') {
      const parentAllowed = ['parent_portal', 'parent_academics', 'parent_financials', 'parent_messages'];
      if (!parentAllowed.includes(currentView)) {
        setCurrentView('parent_portal');
      }
      return;
    }

    if (activePortal === 'parents') {
      const parentViews = ['parent_portal', 'parent_academics', 'parent_financials', 'parent_messages'];
      if (!parentViews.includes(currentView)) {
        setCurrentView('parent_portal');
      }
    } else if (activePortal === 'teachers') {
      const teacherViews = ['teacher_dashboard', 'attendance', 'student_performance', 'pickups', 'academics', 'messages'];
      if (!teacherViews.includes(currentView)) {
        setCurrentView('teacher_dashboard');
      }
    } else if (activePortal === 'admin') {
      const adminViews = ['control_center', 'user_management', 'workflows', 'incidents', 'compliance', 'audit', 'messages'];
      if (!adminViews.includes(currentView)) {
        setCurrentView('control_center');
      }
    } else if (activePortal === 'peoples') {
      const peopleViews = ['students', 'staff', 'visitors'];
      if (!peopleViews.includes(currentView)) {
        setCurrentView('students');
      }
    } else if (activePortal === 'utility') {
      const utilityViews = ['procurement', 'assets', 'health', 'finance', 'workflows'];
      if (!utilityViews.includes(currentView)) {
        setCurrentView('procurement');
      }
    }
  }, [activeRole, activePortal, currentView, setActivePortal]);

  const renderView = () => {
    // Strict RBAC Isolation: Parents cannot access internal administrative or staff tools
    if (activeRole === 'PARENT') {
      switch (currentView) {
        case 'parent_academics':
          return <ParentPortalView initialTab="academics" />;
        case 'parent_financials':
          return <ParentPortalView initialTab="financials" />;
        case 'parent_messages':
          return <ParentPortalView initialTab="messages" />;
        case 'parent_portal':
        default:
          return <ParentPortalView initialTab="safeguard" />;
      }
    }

    switch (currentView) {
      case 'control_center':
        return <SchoolControlCenterView onNavigate={setCurrentView} />;
      case 'teacher_dashboard':
        return <TeacherDashboardView onNavigate={setCurrentView} />;
      case 'parent_portal':
        return <ParentPortalView initialTab="safeguard" />;
      case 'parent_academics':
        return <ParentPortalView initialTab="academics" />;
      case 'parent_financials':
        return <ParentPortalView initialTab="financials" />;
      case 'parent_messages':
        return <ParentPortalView initialTab="messages" />;
      case 'student_performance':
        return <StudentPerformanceView />;
      case 'messages':
        return <SchoolMessagesView />;
      case 'students':
        return <PeopleStudentsView />;
      case 'academics':
        return <AcademicsView />;
      case 'attendance':
        return <AttendanceEngineView />;
      case 'visitors':
        return <VisitorManagementView />;
      case 'pickups':
        return <StudentReleaseView />;
      case 'incidents':
        return <IncidentsSafeguardingView />;
      case 'finance':
        return <FeesFinanceView />;
      case 'procurement':
        return <ProcurementStoresView />;
      case 'assets':
        return <AssetsView />;
      case 'health':
        return <HealthTransportView />;
      case 'workflows':
        return <WorkflowsView />;
      case 'compliance':
        return <ComplianceGovernanceView />;
      case 'audit':
        return <AuditTrailView />;
      case 'user_management':
        return <UserManagementView />;
      default:
        if (activePortal === 'teachers') return <TeacherDashboardView onNavigate={setCurrentView} />;
        if (activePortal === 'parents') return <ParentPortalView />;
        return <SchoolControlCenterView onNavigate={setCurrentView} />;
    }
  };

  return (
    <div className="relative flex h-screen w-screen overflow-hidden text-slate-900 font-sans selection:bg-sky-500/30 selection:text-sky-950">
      {/* Animated Light Blue, Pink & White Gradient Body Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-gradient-to-br from-sky-100 via-white to-blue-200 animate-gradient-flow" />

      <Sidebar
        currentView={currentView}
        onNavigate={setCurrentView}
        onNavigateLanding={onNavigateLanding}
      />
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Header
          currentView={currentView}
          onNavigate={setCurrentView}
          onNavigateLanding={onNavigateLanding}
        />
        <main className="flex-1 overflow-y-auto p-5 md:p-7 bg-transparent">
          <Suspense
            fallback={
              <div className="flex min-h-48 items-center justify-center text-sm font-medium text-slate-500">
                Loading view...
              </div>
            }
          >
            {renderView()}
          </Suspense>
        </main>
      </div>
    </div>
  );
};
