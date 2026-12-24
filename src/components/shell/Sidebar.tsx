import React, { useState } from 'react';
import { useAuth, PortalType } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarCheck,
  ShieldCheck,
  UserCheck,
  KeyRound,
  AlertTriangle,
  Receipt,
  Boxes,
  PackageCheck,
  HeartPulse,
  GitPullRequest,
  FileCheck,
  History,
  Home,
  LogOut,
  Award,
  Mail,
  UserCog,
  BookOpen,
  Building,
  HeartHandshake,
  Layers,
  ChevronDown,
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onNavigateLanding?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate, onNavigateLanding }) => {
  const {
    user,
    firebaseUser,
    activeRole,
    isPlatformAdmin,
    activePortal,
    allowedPortals,
    setActivePortal,
    loginWithGoogle,
    logout,
  } = useAuth();
  const [showPortalDropdown, setShowPortalDropdown] = useState(false);
  const role = activeRole || user?.role || 'PENDING_VERIFICATION';

  // Definition of the 5 Separate Institutional Portals
  const PORTALS: Array<{ id: PortalType; label: string; badge: string; icon: any; defaultView: string }> = [
    {
      id: 'admin',
      label: 'School Admins Portal',
      badge: 'GOVERNANCE',
      icon: ShieldCheck,
      defaultView: 'control_center',
    },
    {
      id: 'teachers',
      label: 'Teachers Portal',
      badge: 'CLASSROOM',
      icon: GraduationCap,
      defaultView: 'teacher_dashboard',
    },
    {
      id: 'parents',
      label: 'Parents Portal',
      badge: 'GUARDIAN',
      icon: HeartHandshake,
      defaultView: 'parent_portal',
    },
    {
      id: 'peoples',
      label: "People's Portal",
      badge: 'DIRECTORY',
      icon: Users,
      defaultView: 'students',
    },
    {
      id: 'utility',
      label: 'Utility Portal',
      badge: 'OPERATIONS',
      icon: Boxes,
      defaultView: 'procurement',
    },
  ];

  // Dedicated Navigation Sections strictly partitioned by Portal
  const portalNavConfigs: Record<PortalType, Array<{ title: string; items: Array<{ id: string; label: string; icon: any }> }>> = {
    // 1. School Admins Portal
    admin: [
      {
        title: 'EXECUTIVE & GOVERNANCE',
        items: [
          { id: 'control_center', label: 'Executive Dashboard', icon: LayoutDashboard },
          { id: 'user_management', label: 'Staff Directory & RBAC', icon: UserCog },
          { id: 'workflows', label: 'Approvals Inbox', icon: GitPullRequest },
        ],
      },
      {
        title: 'SAFEGUARDING & OVERSIGHT',
        items: [
          { id: 'incidents', label: 'Safeguarding Incidents', icon: AlertTriangle },
          { id: 'compliance', label: 'Policies & Standards', icon: FileCheck },
          { id: 'audit', label: 'System Audit Log', icon: History },
          { id: 'messages', label: 'Institutional Notices', icon: Mail },
        ],
      },
    ],

    // 2. Teachers Portal
    teachers: [
      {
        title: 'MY CLASSROOM',
        items: [
          { id: 'teacher_dashboard', label: 'Teacher Workspace', icon: GraduationCap },
          { id: 'attendance', label: 'Daily Roll Call & Register', icon: CalendarCheck },
          { id: 'student_performance', label: 'Terminal Grading & Reports', icon: Award },
        ],
      },
      {
        title: 'DISMISSAL & LESSONS',
        items: [
          { id: 'pickups', label: 'Verified Gate Dismissal', icon: KeyRound },
          { id: 'academics', label: 'Curriculum & Timetable', icon: BookOpen },
          { id: 'messages', label: 'Class Notices', icon: Mail },
        ],
      },
    ],

    // 3. Parents Portal (Strictly Isolated for Guardians)
    parents: [
      {
        title: 'MY WARDS & SAFEGUARDING',
        items: [
          { id: 'parent_portal', label: 'Child Status & Live Telemetry', icon: ShieldCheck },
          { id: 'parent_academics', label: 'Terminal Report Cards', icon: Award },
        ],
      },
      {
        title: 'FINANCIALS & CIRCULARS',
        items: [
          { id: 'parent_financials', label: 'School Fees & Receipts', icon: Receipt },
          { id: 'parent_messages', label: 'Headteacher Circulars', icon: Mail },
        ],
      },
    ],

    // 4. People's Portal
    peoples: [
      {
        title: 'STUDENTS & ADMISSIONS',
        items: [
          { id: 'students', label: 'Pupils Directory & Admissions', icon: Users },
          { id: 'academics', label: 'Class Enrolments & Streams', icon: GraduationCap },
        ],
      },
      {
        title: 'STAFF & CONTACTS',
        items: [
          { id: 'user_management', label: 'Faculty & Staff Roster', icon: UserCog },
          { id: 'pickups', label: 'Authorized Collectors', icon: KeyRound },
        ],
      },
      {
        title: 'GATE ACCESS & SECURITY',
        items: [
          { id: 'visitors', label: 'Gatehouse Visitors', icon: UserCheck },
        ],
      },
    ],

    // 5. Utility Portal
    utility: [
      {
        title: 'STORES & REQUISITIONS',
        items: [
          { id: 'procurement', label: 'Store Requisitions & Orders', icon: Boxes },
          { id: 'assets', label: 'Institutional Assets', icon: PackageCheck },
        ],
      },
      {
        title: 'LOGISTICS & HEALTH',
        items: [
          { id: 'health', label: 'Infirmary & Bus Fleet', icon: HeartPulse },
          { id: 'finance', label: 'Operational Ledger', icon: Receipt },
          { id: 'workflows', label: 'Procurement Sign-offs', icon: GitPullRequest },
        ],
      },
    ],
  };

  const currentPortalConfig = PORTALS.find(p => p.id === activePortal) || PORTALS[0];
  const activeNavSections = portalNavConfigs[activePortal] || portalNavConfigs.admin;

  const handleSelectPortal = (portalId: PortalType) => {
    setActivePortal(portalId);
    setShowPortalDropdown(false);
    const targetPortal = PORTALS.find(p => p.id === portalId);
    if (targetPortal) {
      onNavigate(targetPortal.defaultView);
    }
  };

  const canSwitchPortals = allowedPortals.length > 1 || isPlatformAdmin;

  return (
    <aside className="w-68 bg-slate-950/90 backdrop-blur-xl border-r border-white/10 flex flex-col h-full select-none shrink-0 shadow-2xl">
      {/* Institutional Portal Switcher Header */}
      <div className="p-3.5 border-b border-white/10 bg-slate-900/60">
        <div className="text-[10px] font-mono font-bold tracking-widest text-slate-400 uppercase mb-1.5 flex items-center justify-between">
          <span>PORTAL CONTEXT</span>
          <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-amber-400/20 text-amber-300 border border-amber-400/30">
            {currentPortalConfig.badge}
          </span>
        </div>

        {canSwitchPortals ? (
          <div className="relative">
            <button
              onClick={() => setShowPortalDropdown(!showPortalDropdown)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-800 text-white border border-white/15 transition-all text-left shadow-sm cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <currentPortalConfig.icon className="w-4.5 h-4.5 text-amber-400 shrink-0" />
                <span className="text-xs font-bold text-slate-100 truncate">
                  {currentPortalConfig.label}
                </span>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${showPortalDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showPortalDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-slate-900 border border-white/20 rounded-xl shadow-2xl z-50 p-1 space-y-1 backdrop-blur-xl animate-fade-in">
                {PORTALS.filter(p => allowedPortals.includes(p.id) || isPlatformAdmin).map((p) => {
                  const Icon = p.icon;
                  const isSelected = p.id === activePortal;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSelectPortal(p.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left cursor-pointer ${
                        isSelected
                          ? 'bg-amber-400 text-slate-950 font-black shadow-sm'
                          : 'text-slate-200 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-slate-950' : 'text-slate-400'}`} />
                      <span className="truncate">{p.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-slate-800/60 border border-white/10 text-white">
            <currentPortalConfig.icon className="w-4.5 h-4.5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-black text-slate-100 truncate">{currentPortalConfig.label}</div>
              <div className="text-[10px] text-slate-400 font-medium truncate">Authorized Workspace</div>
            </div>
          </div>
        )}
      </div>

      {/* Portal-Specific Navigation Items */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-5 scrollbar-thin scrollbar-thumb-slate-800">
        {activeNavSections.map((section, idx) => (
          <div key={idx} className="space-y-1.5">
            <div className="px-3 text-[11px] font-black tracking-wider text-slate-400 uppercase">
              {section.title}
            </div>
            <div className="space-y-1 pt-0.5">
              {section.items.map(item => {
                const Icon = item.icon;
                const isActive = currentView === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={`btn-spill w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all text-left cursor-pointer ${
                      isActive
                        ? 'bg-amber-400 text-slate-950 font-black shadow-md border border-amber-300 ring-2 ring-amber-400/20'
                        : 'text-slate-200 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* User Session Profile & Role Guard */}
      <div className="p-3.5 border-t border-white/10 bg-slate-950/90 space-y-2.5">
        {firebaseUser ? (
          <>
            <div className="p-2.5 rounded-xl bg-slate-900/90 border border-white/15 shadow-sm space-y-2">
              <div className="flex items-center gap-3">
                {firebaseUser.photoURL ? (
                  <img
                    src={firebaseUser.photoURL}
                    alt={firebaseUser.displayName || 'Staff'}
                    className="w-8 h-8 rounded-full border border-amber-400/50 object-cover shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 font-black flex items-center justify-center text-xs shrink-0 font-sans">
                    {user?.fullName?.charAt(0) || 'U'}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-white truncate">
                    {user?.fullName || firebaseUser.displayName || 'Staff Member'}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate font-mono">
                    {firebaseUser.email}
                  </div>
                </div>
              </div>

              {/* Authoritative Role Badge */}
              <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[10px]">
                <div className="flex items-center gap-1.5 font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  <span className="font-mono text-amber-300 uppercase">
                    {user?.role || activeRole}
                  </span>
                </div>
                {user?.staffIdNumber && (
                  <span className="text-[9px] font-mono text-slate-400">
                    {user.staffIdNumber}
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={logout}
              className="btn-spill w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-300 hover:text-rose-100 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </>
        ) : (
          <button
            onClick={() => loginWithGoogle()}
            className="btn-spill btn-spill-amber w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow-lg shadow-amber-400/20 border border-amber-300 cursor-pointer"
          >
            <UserCheck className="w-4 h-4 text-slate-950" />
            <span>Sign In</span>
          </button>
        )}

        {onNavigateLanding && (
          <button
            onClick={onNavigateLanding}
            className="btn-spill w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Public Portal</span>
          </button>
        )}
      </div>
    </aside>
  );
};
