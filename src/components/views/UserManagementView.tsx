import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { UserDoc, UserRole } from '../../lib/firestoreService';
import {
  ShieldCheck,
  UserCog,
  Users,
  UserCheck,
  UserX,
  Clock,
  Search,
  Filter,
  Plus,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  Building2,
  BadgeCheck,
  Mail,
  Phone,
  FileText,
  Lock,
  Unlock,
  KeyRound,
  RotateCcw,
  Sparkles,
  Info,
} from 'lucide-react';

export const UserManagementView: React.FC = () => {
  const { user, isPlatformAdmin, assignUserRole, preProvisionStaff, isAuthenticated } = useAuth();
  const canManageUsers = isPlatformAdmin;
  const [users, setUsers] = useState<UserDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'directory' | 'matrix' | 'provision' | 'audit'>('directory');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Edit Role Modal State
  const [selectedUser, setSelectedUser] = useState<UserDoc | null>(null);
  const [editRole, setEditRole] = useState<UserRole>('CLASS_TEACHER');
  const [editDepartment, setEditDepartment] = useState('');
  const [editStatus, setEditStatus] = useState<'ACTIVE' | 'PENDING' | 'SUSPENDED'>('ACTIVE');
  const [editReason, setEditReason] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Pre-provision Staff State
  const [provisionForm, setProvisionForm] = useState({
    email: '',
    fullName: '',
    role: 'CLASS_TEACHER' as UserRole,
    department: 'Lower Primary Instruction',
    staffIdNumber: '',
    phone: '',
  });
  const [provisioning, setProvisioning] = useState(false);
  const [provisionSuccess, setProvisionSuccess] = useState<string | null>(null);
  const [provisionError, setProvisionError] = useState<string | null>(null);

  // Audit Logs state
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [userList, logs] = await Promise.all([
        api.users.getAll(),
        api.audit.getAll(),
      ]);
      setUsers(userList);
      setAuditLogs(logs.filter((l: any) => l.resourceType === 'users'));
    } catch (err) {
      console.error('Failed to load user management records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const handleOpenEditModal = (u: UserDoc) => {
    setSelectedUser(u);
    setEditRole(u.role);
    setEditDepartment(u.department || '');
    setEditStatus(u.status || 'ACTIVE');
    setEditReason('');
    setEditError(null);
  };

  const handleSaveRoleAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSavingEdit(true);
    setEditError(null);

    try {
      await assignUserRole(selectedUser.id, editRole, editDepartment, editStatus);
      setSelectedUser(null);
      await loadData();
    } catch (err: any) {
      console.error('Failed to update role:', err);
      setEditError(err.message || 'Failed to update user role');
    } finally {
      setSavingEdit(false);
    }
  };

  const handlePreProvisionStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setProvisioning(true);
    setProvisionSuccess(null);
    setProvisionError(null);

    try {
      if (!provisionForm.email || !provisionForm.fullName) {
        throw new Error('Please specify both institutional email and staff full name.');
      }
      await preProvisionStaff(provisionForm);
      setProvisionSuccess(`Successfully provisioned ${provisionForm.fullName} as ${provisionForm.role}.`);
      setProvisionForm({
        email: '',
        fullName: '',
        role: 'CLASS_TEACHER',
        department: 'Lower Primary Instruction',
        staffIdNumber: '',
        phone: '',
      });
      await loadData();
    } catch (err: any) {
      console.error('Failed to provision staff:', err);
      setProvisionError(err.message || 'Failed to pre-provision staff member.');
    } finally {
      setProvisioning(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.staffIdNumber && u.staffIdNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (u.department && u.department.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'ALL' || u.status === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case 'PLATFORM_ADMIN':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'HEAD_TEACHER':
        return 'bg-indigo-100 text-indigo-900 border-indigo-300';
      case 'BURSAR':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
      case 'CLASS_TEACHER':
        return 'bg-sky-100 text-sky-900 border-sky-300';
      case 'SECURITY_OFFICER':
        return 'bg-rose-100 text-rose-900 border-rose-300';
      case 'STOREKEEPER':
        return 'bg-orange-100 text-orange-900 border-orange-300';
      case 'PARENT':
        return 'bg-purple-100 text-purple-900 border-purple-300';
      case 'PENDING_VERIFICATION':
      default:
        return 'bg-yellow-100 text-yellow-900 border-yellow-300 animate-pulse';
    }
  };

  const metrics = {
    total: users.length,
    active: users.filter((u) => u.status === 'ACTIVE').length,
    pending: users.filter((u) => u.role === 'PENDING_VERIFICATION' || u.status === 'PENDING').length,
    admins: users.filter((u) => u.role === 'PLATFORM_ADMIN' || u.role === 'HEAD_TEACHER').length,
  };

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header */}
      <div className="bg-white/90 backdrop-blur-xl border border-white/90 p-5 rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-950 flex items-center gap-2">
            <UserCog className="w-5 h-5 text-amber-600" />
            <span>Staff Directory &amp; RBAC</span>
          </h1>
        </div>

        {canManageUsers && (
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('provision')}
              className="btn-spill btn-spill-amber px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-sm flex items-center gap-2 cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Onboard User</span>
            </button>
          </div>
        )}
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white/85 p-4 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-bold uppercase">Total Accounts</span>
            <Users className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-2xl font-black text-slate-950 font-mono">{metrics.total}</div>
        </div>

        <div className="bg-white/85 p-4 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-bold uppercase">Active Staff</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700 font-mono">{metrics.active}</div>
        </div>

        <div className="bg-white/85 p-4 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-bold uppercase">Pending</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-700 font-mono">{metrics.pending}</div>
        </div>

        <div className="bg-white/85 p-4 rounded-xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-bold uppercase">Administrators</span>
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-indigo-700 font-mono">{metrics.admins}</div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('directory')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'directory'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Institutional Staff Directory ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('matrix')}
          className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'matrix'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          RBAC Permissions Matrix
        </button>
        {canManageUsers && (
          <>
            <button
              onClick={() => setActiveTab('provision')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'provision'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              Admin Onboard User
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'audit'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              RBAC Audit Log ({auditLogs.length})
            </button>
          </>
        )}
      </div>

      {/* TAB 1: Directory */}
      {activeTab === 'directory' && (
        <div className="bg-white/90 backdrop-blur-xl border border-white/90 rounded-2xl p-5 shadow-xs space-y-4">
          {/* Filter and Search Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search staff by name, email, ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 shadow-xs"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-amber-500 cursor-pointer shadow-xs"
              >
                <option value="ALL">All Roles ({users.length})</option>
                <option value="PLATFORM_ADMIN">Platform Admin</option>
                <option value="HEAD_TEACHER">Head Teacher / Principal</option>
                <option value="BURSAR">Bursar / Accountant</option>
                <option value="CLASS_TEACHER">Class Teacher</option>
                <option value="SECURITY_OFFICER">Security Officer</option>
                <option value="STOREKEEPER">Storekeeper</option>
                <option value="PARENT">Parent / Guardian</option>
                <option value="PENDING_VERIFICATION">Pending Verification</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-amber-500 cursor-pointer shadow-xs"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="PENDING">Pending</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
            </div>
          </div>

          {/* Staff Roster Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-700 font-black uppercase text-[11px] tracking-wider">
                  <th className="py-3 px-4">Staff Member</th>
                  <th className="py-3 px-4">Staff ID &amp; Dept</th>
                  <th className="py-3 px-4">Authoritative Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Delegation Authority</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-slate-500 font-semibold">
                      No staff accounts found matching filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            {u.avatarUrl ? (
                              <img
                                src={u.avatarUrl}
                                alt={u.fullName}
                                className="w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-900 border border-amber-300 flex items-center justify-center font-black text-xs shrink-0">
                                {u.fullName.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <div className="font-black text-slate-950 text-sm flex items-center gap-1.5">
                                <span>{u.fullName}</span>
                              </div>
                              <div className="text-[11px] text-slate-500 font-mono">{u.email}</div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 font-medium text-slate-700">
                          <div className="font-mono text-slate-900 font-bold">
                            {u.staffIdNumber || '—'}
                          </div>
                          <div className="text-[11px] text-slate-500">{u.department || 'General Administration'}</div>
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono font-bold border uppercase ${getRoleBadgeStyle(
                              u.role
                            )}`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {u.role.replace(/_/g, ' ')}
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              u.status === 'ACTIVE'
                                ? 'bg-emerald-100 text-emerald-800'
                                : u.status === 'SUSPENDED'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-yellow-100 text-yellow-800 animate-pulse'
                            }`}
                          >
                            {u.status || 'ACTIVE'}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-[11px] text-slate-600">
                          <div>Assigned by: <strong className="text-slate-900">{u.assignedBy || 'System Bootstrap'}</strong></div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            {u.assignedAt ? new Date(u.assignedAt).toLocaleDateString() : 'Initial Setup'}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          {canManageUsers ? (
                            <button
                              onClick={() => handleOpenEditModal(u)}
                              disabled={u.id === user?.id}
                              className="btn-spill btn-spill-sky inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 text-sky-900 hover:bg-sky-100 border border-sky-300 font-bold text-xs transition-all cursor-pointer disabled:opacity-40"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>Edit Role</span>
                            </button>
                          ) : (
                            <span className="text-[10px] font-mono font-bold text-slate-400">View Only</span>
                          )}
                        </td>
                      </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: RBAC Matrix */}
      {activeTab === 'matrix' && (
        <div className="bg-white/90 backdrop-blur-xl border border-white/90 rounded-2xl p-6 shadow-xs space-y-6">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
            <ShieldCheck className="w-6 h-6 text-indigo-700" />
            <div>
              <h2 className="text-base font-black text-slate-950">
                Role &amp; Permission Matrix
              </h2>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-800 font-black uppercase text-[11px]">
                  <th className="py-3 px-4">Role Title</th>
                  <th className="py-3 px-4">Academics &amp; Grading</th>
                  <th className="py-3 px-4">Roll Call Attendance</th>
                  <th className="py-3 px-4">Dismissal Release</th>
                  <th className="py-3 px-4">Bursary &amp; Payments</th>
                  <th className="py-3 px-4">Stores Requisitions</th>
                  <th className="py-3 px-4">Safeguarding Incidents</th>
                  <th className="py-3 px-4">User Management &amp; Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className="bg-amber-50/40">
                  <td className="py-3.5 px-4 font-black text-amber-950">PLATFORM_ADMIN</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Full Access</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Full Access</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Full Access</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Full Access</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Approve / Issue</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Vault Custodian</td>
                  <td className="py-3.5 px-4 text-amber-800 font-black">Sole RBAC Authority</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-black text-indigo-950">HEAD_TEACHER</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Report Endorsements</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Correction Review</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Exception Override</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Financial Summary</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">First Stage Approval</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Investigation Lead</td>
                  <td className="py-3.5 px-4 text-slate-600 font-medium">Directory View</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-black text-emerald-950">BURSAR</td>
                  <td className="py-3.5 px-4 text-slate-400">View Only</td>
                  <td className="py-3.5 px-4 text-slate-400">View Only</td>
                  <td className="py-3.5 px-4 text-slate-400">Deny</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Record / Audit / Ledger</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Settlement Release</td>
                  <td className="py-3.5 px-4 text-slate-400">View Only</td>
                  <td className="py-3.5 px-4 text-slate-400">Deny</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-black text-sky-950">CLASS_TEACHER</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Continuous &amp; Exam Scoring</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Daily Roll Call Submission</td>
                  <td className="py-3.5 px-4 text-slate-400">View Only</td>
                  <td className="py-3.5 px-4 text-slate-400">Fee Status Check</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Submit Stationery Req</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Report Incident</td>
                  <td className="py-3.5 px-4 text-slate-400">Deny</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-black text-rose-950">SECURITY_OFFICER</td>
                  <td className="py-3.5 px-4 text-slate-400">Deny</td>
                  <td className="py-3.5 px-4 text-slate-400">Gate Telemetry</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">PIN Egress Verification</td>
                  <td className="py-3.5 px-4 text-slate-400">Deny</td>
                  <td className="py-3.5 px-4 text-slate-400">Deny</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Perimeter Log</td>
                  <td className="py-3.5 px-4 text-slate-400">Deny</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-black text-orange-950">STOREKEEPER</td>
                  <td className="py-3.5 px-4 text-slate-400">Deny</td>
                  <td className="py-3.5 px-4 text-slate-400">Deny</td>
                  <td className="py-3.5 px-4 text-slate-400">Deny</td>
                  <td className="py-3.5 px-4 text-slate-400">Deny</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Stock In / Stock Out</td>
                  <td className="py-3.5 px-4 text-slate-400">Deny</td>
                  <td className="py-3.5 px-4 text-slate-400">Deny</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-black text-purple-950">PARENT</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Ward Report Card</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Ward Attendance View</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Pickup PIN Generation</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-bold">Ward Invoice &amp; Pay</td>
                  <td className="py-3.5 px-4 text-slate-400">Deny</td>
                  <td className="py-3.5 px-4 text-slate-400">Ward Notices</td>
                  <td className="py-3.5 px-4 text-slate-400">Deny</td>
                </tr>
                <tr className="bg-yellow-50/50">
                  <td className="py-3.5 px-4 font-black text-yellow-950">PENDING_VERIFICATION</td>
                  <td className="py-3.5 px-4 text-slate-400">Restricted</td>
                  <td className="py-3.5 px-4 text-slate-400">Restricted</td>
                  <td className="py-3.5 px-4 text-slate-400">Restricted</td>
                  <td className="py-3.5 px-4 text-slate-400">Restricted</td>
                  <td className="py-3.5 px-4 text-slate-400">Restricted</td>
                  <td className="py-3.5 px-4 text-slate-400">Restricted</td>
                  <td className="py-3.5 px-4 text-slate-400">Restricted</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Pre-provision Staff */}
      {activeTab === 'provision' && (
        <div className="bg-white/90 backdrop-blur-xl border border-white/90 rounded-2xl p-6 shadow-xs max-w-2xl space-y-5">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-black text-slate-950 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-amber-600" />
              <span>Onboard Institutional User</span>
            </h2>
          </div>

          {provisionSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-bold text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{provisionSuccess}</span>
            </div>
          )}

          {provisionError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-xs font-bold text-rose-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{provisionError}</span>
            </div>
          )}

          <form onSubmit={handlePreProvisionStaff} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-800">
                  Staff Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. j.mensah@royalcrown.edu.gh"
                  value={provisionForm.email}
                  onChange={(e) => setProvisionForm({ ...provisionForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 shadow-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-black text-slate-800">
                  Staff Full Legal Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mr. Joseph Mensah"
                  value={provisionForm.fullName}
                  onChange={(e) => setProvisionForm({ ...provisionForm, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 shadow-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-800">
                  Assigned RBAC Role <span className="text-rose-500">*</span>
                </label>
                <select
                  value={provisionForm.role}
                  onChange={(e) => setProvisionForm({ ...provisionForm, role: e.target.value as UserRole })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500 cursor-pointer shadow-xs"
                >
                  <option value="HEAD_TEACHER">HEAD TEACHER / PRINCIPAL</option>
                  <option value="BURSAR">BURSAR / ACCOUNTANT</option>
                  <option value="CLASS_TEACHER">CLASS TEACHER</option>
                  <option value="SECURITY_OFFICER">SECURITY OFFICER</option>
                  <option value="STOREKEEPER">STOREKEEPER / PROCUREMENT</option>
                  <option value="PLATFORM_ADMIN">PLATFORM ADMIN (System Genesis)</option>
                  <option value="PARENT">PARENT / GUARDIAN</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-black text-slate-800">
                  Staff Identification Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Staff ID number"
                  value={provisionForm.staffIdNumber}
                  onChange={(e) => setProvisionForm({ ...provisionForm, staffIdNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 shadow-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-800">Department / Division</label>
                <input
                  type="text"
                  placeholder="e.g. Science Discovery Lab / Upper Primary"
                  value={provisionForm.department}
                  onChange={(e) => setProvisionForm({ ...provisionForm, department: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 shadow-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-black text-slate-800">Official Contact Phone</label>
                <input
                  type="tel"
                  placeholder="e.g. +233 24 555 0192"
                  value={provisionForm.phone}
                  onChange={(e) => setProvisionForm({ ...provisionForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 shadow-xs"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={provisioning}
                className="btn-spill btn-spill-amber w-full py-3 rounded-xl bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{provisioning ? 'Registering Staff Record...' : 'Pre-Provision Staff Record'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 4: RBAC Audit Log */}
      {activeTab === 'audit' && (
        <div className="bg-white/90 backdrop-blur-xl border border-white/90 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <div>
              <h2 className="text-sm font-black text-slate-950 uppercase tracking-wider">
                Identity &amp; Role Delegation Audit
              </h2>
            </div>
            <span className="text-xs font-mono font-bold text-amber-700">Audit Vault</span>
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {auditLogs.length === 0 ? (
              <div className="text-center py-10 text-slate-500 font-semibold text-xs">
                No user role mutations recorded in this session.
              </div>
            ) : (
              auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between gap-4"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-slate-900 bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded text-[10px]">
                        {log.action}
                      </span>
                      <span className="text-slate-700 font-bold">{log.reason || 'Role updated'}</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Actor: <span className="font-bold text-slate-800">{log.actorName}</span> ({log.actorRole})
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono shrink-0">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Edit Role Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <UserCog className="w-5 h-5 text-amber-600" />
                <div>
                  <h3 className="text-base font-black text-slate-950">Modify Staff Role &amp; Access</h3>
                  <p className="text-xs text-slate-500">{selectedUser.fullName} ({selectedUser.email})</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer"
              >
                &times;
              </button>
            </div>

            {editError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs text-rose-800 font-bold">
                {editError}
              </div>
            )}

            <form onSubmit={handleSaveRoleAssignment} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-800">Authoritative Institutional Role</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as UserRole)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500 cursor-pointer shadow-xs"
                >
                  <option value="PLATFORM_ADMIN">PLATFORM ADMIN (System Governance)</option>
                  <option value="HEAD_TEACHER">HEAD TEACHER / PRINCIPAL</option>
                  <option value="BURSAR">BURSAR / ACCOUNTANT</option>
                  <option value="CLASS_TEACHER">CLASS TEACHER</option>
                  <option value="SECURITY_OFFICER">SECURITY OFFICER</option>
                  <option value="STOREKEEPER">STOREKEEPER / PROCUREMENT</option>
                  <option value="PARENT">PARENT / GUARDIAN</option>
                  <option value="PENDING_VERIFICATION">PENDING VERIFICATION (Restricted)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-black text-slate-800">Assigned Department</label>
                <input
                  type="text"
                  placeholder="e.g. Science Faculty / Lower Primary"
                  value={editDepartment}
                  onChange={(e) => setEditDepartment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 shadow-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-black text-slate-800">Account Authorization Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500 cursor-pointer shadow-xs"
                >
                  <option value="ACTIVE">ACTIVE (Authorized to perform role duties)</option>
                  <option value="PENDING">PENDING (Awaiting background verification)</option>
                  <option value="SUSPENDED">SUSPENDED (Revoke access immediately)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-black text-slate-800">
                  Governance Rationale / Audit Justification
                </label>
                <input
                  type="text"
                  placeholder="e.g. Promoted to Senior Bursar upon approval"
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 shadow-xs"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="w-1/2 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="btn-spill btn-spill-amber w-1/2 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{savingEdit ? 'Persisting...' : 'Apply Role'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
