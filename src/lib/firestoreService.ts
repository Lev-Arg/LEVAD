import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  writeBatch,
} from 'firebase/firestore';
import { auth } from './firebase';
import { db, handleFirestoreError, OperationType } from './firestore';

export type UserRole =
  | 'PLATFORM_ADMIN'
  | 'MANAGING_DIRECTOR'
  | 'HEAD_TEACHER'
  | 'BURSAR'
  | 'CLASS_TEACHER'
  | 'SECURITY_OFFICER'
  | 'STOREKEEPER'
  | 'PARENT'
  | 'PENDING_VERIFICATION';

export interface UserDoc {
  id: string;
  uid: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED';
  department?: string;
  staffIdNumber?: string;
  phone?: string;
  schoolId: string;
  avatarUrl?: string;
  assignedBy?: string;
  assignedAt?: string;
  createdAt: string;
  updatedAt?: string;
  lastLoginAt?: string;
}

export interface StudentDoc {
  id: string;
  studentNumber: string;
  firstName: string;
  lastName: string;
  className: string;
  classId?: string;
  status: string;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  allergies?: string;
  guardianName?: string;
  guardianPhone?: string;
  guardianEmail?: string;
  parentEmail?: string;
  rfidBadgeId?: string;
  pickupPin?: string;
  authorizedPickups?: Array<{
    id: string;
    fullName: string;
    relationship: string;
    phone: string;
    nationalIdNumber?: string;
    verificationPin?: string;
    status?: string;
  }>;
  createdAt?: string;
}

export interface AttendanceDoc {
  id: string;
  studentId: string;
  studentName?: string;
  className?: string;
  date: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
  timeRecorded?: string;
  notes?: string;
  recordedBy?: string;
}

export interface VisitorDoc {
  id: string;
  visitorName: string;
  idNumber?: string;
  phone?: string;
  purpose: string;
  hostPerson?: string;
  badgeNumber?: string;
  status: 'ON_SITE' | 'CHECKED_OUT' | 'EXPECTED';
  checkInTime?: string;
  checkOutTime?: string;
  actualCheckIn?: string;
}

export interface PickupDoc {
  id: string;
  studentId: string;
  fullName: string;
  relationship: string;
  phone: string;
  nationalIdNumber?: string;
  verificationPin: string;
  validUntil?: string;
  status: 'ACTIVE' | 'USED' | 'REVOKED';
  createdAt?: string;
}

export interface MessageDoc {
  id: string;
  senderName: string;
  senderRole?: string;
  targetAudience?: string;
  title: string;
  content: string;
  priority: 'URGENT' | 'IMPORTANT' | 'GENERAL';
  category: string;
  createdAt: string;
  readByGuardianIds?: string[];
}

export interface PaymentDoc {
  id: string;
  receiptNumber: string;
  studentId?: string;
  studentName?: string;
  amount: number;
  paymentMethod: string;
  reference?: string;
  term?: string;
  createdAt: string;
}

export interface InventoryDoc {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit?: string;
  minThreshold?: number;
  location?: string;
}

export interface RequisitionDoc {
  id: string;
  itemDescription: string;
  department?: string;
  quantity: number;
  estimatedCost: number;
  requestedBy?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'DISBURSED';
  approvalStage?: string;
  createdAt: string;
}

export interface AssetDoc {
  id: string;
  assetTag: string;
  name: string;
  serialNumber?: string;
  location: string;
  custodianName?: string;
  condition: 'OPERATIONAL' | 'MAINTENANCE_REQUIRED' | 'DECOMMISSIONED';
  purchaseCost?: number;
  nextAuditDate?: string;
}

export interface IncidentDoc {
  id: string;
  title: string;
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  location?: string;
  description?: string;
  reportedBy?: string;
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED';
  actionTaken?: string;
  createdAt: string;
}

export interface AuditLogDoc {
  id: string;
  action: string;
  actorName: string;
  actorRole: string;
  actorUid?: string;
  resourceType?: string;
  resourceId?: string;
  reason?: string;
  timestamp: string;
}

// ----------------- Real Firestore Services -----------------

export const firestoreService = {
  // Users & RBAC
  users: {
    async getAll(): Promise<UserDoc[]> {
      if (!auth.currentUser) return [];
      try {
        const snap = await getDocs(collection(db, 'users'));
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as UserDoc));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'users');
        return [];
      }
    },
    async getById(id: string): Promise<UserDoc | null> {
      if (!auth.currentUser) return null;
      try {
        const snap = await getDoc(doc(db, 'users', id));
        if (!snap.exists()) return null;
        return { id: snap.id, ...snap.data() } as UserDoc;
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${id}`);
        return null;
      }
    },
    async assignRole(
      userId: string,
      newRole: UserRole,
      department?: string,
      status?: 'ACTIVE' | 'PENDING' | 'SUSPENDED'
    ): Promise<void> {
      try {
        const ref = doc(db, 'users', userId);
        const currentSnap = await getDoc(ref);
        const currentData = currentSnap.data();
        if (!currentData?.email) {
          throw new Error(`Cannot assign a role to user ${userId}: account email is missing.`);
        }

        const updates: any = {
          role: newRole,
          updatedAt: new Date().toISOString(),
          assignedBy: auth.currentUser?.email || 'Administrator',
          assignedAt: new Date().toISOString(),
        };
        if (department !== undefined) updates.department = department;
        if (status !== undefined) updates.status = status;
        const batch = writeBatch(db);
        batch.update(ref, updates);
        batch.set(doc(db, 'staffProvisioning', currentData.email), {
          email: currentData.email,
          role: newRole,
          status: status ?? currentData.status ?? 'ACTIVE',
          updatedAt: new Date().toISOString(),
        }, { merge: true });
        if (newRole === 'PLATFORM_ADMIN') {
          batch.set(doc(db, 'admins', userId), {
            email: currentData.email,
            assignedAt: new Date().toISOString(),
            ...(auth.currentUser?.email ? { assignedBy: auth.currentUser.email } : {}),
          });
        } else {
          batch.delete(doc(db, 'admins', userId));
        }
        await batch.commit();

        await firestoreService.audit.log(
          'USER_ROLE_ASSIGNED',
          'users',
          userId,
          `Assigned role ${newRole} (Dept: ${department || 'General'}) by ${auth.currentUser?.email}`
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${userId}`);
        throw err;
      }
    },
    async preProvisionStaff(data: {
      email: string;
      fullName: string;
      role: UserRole;
      department: string;
      staffIdNumber: string;
      phone?: string;
    }): Promise<UserDoc> {
      const id = `staff-${data.email.replace(/[^a-zA-Z0-9]/g, '_')}`;
      const payload: UserDoc = {
        id,
        uid: id,
        email: data.email.toLowerCase().trim(),
        fullName: data.fullName,
        role: data.role,
        status: 'ACTIVE',
        department: data.department,
        staffIdNumber: data.staffIdNumber,
        phone: data.phone || '',
        schoolId: 'sch-primary',
        assignedBy: auth.currentUser?.email || 'Administrator',
        assignedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'users', id), payload);
        batch.set(doc(db, 'staffProvisioning', payload.email), {
          email: payload.email,
          role: payload.role,
          status: payload.status,
          createdAt: payload.createdAt,
        });
        if (data.role === 'PLATFORM_ADMIN') {
          batch.set(doc(db, 'admins', id), {
            email: data.email,
            assignedAt: new Date().toISOString(),
          });
        }
        await batch.commit();
        await firestoreService.audit.log(
          'STAFF_PRE_PROVISIONED',
          'users',
          id,
          `Pre-registered staff ${data.fullName} (${data.email}) as ${data.role} in ${data.department}`
        );
        return payload;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${id}`);
        throw err;
      }
    },
    async updateStatus(userId: string, status: 'ACTIVE' | 'PENDING' | 'SUSPENDED', reason?: string): Promise<void> {
      try {
        const ref = doc(db, 'users', userId);
        const userSnap = await getDoc(ref);
        const userData = userSnap.data();
        if (!userData?.email) {
          throw new Error(`Cannot update status for user ${userId}: account email is missing.`);
        }

        const batch = writeBatch(db);
        batch.update(ref, {
          status,
          updatedAt: new Date().toISOString(),
        });
        batch.set(doc(db, 'staffProvisioning', userData.email), {
          email: userData.email,
          role: userData.role,
          status,
          updatedAt: new Date().toISOString(),
        }, { merge: true });
        await batch.commit();
        await firestoreService.audit.log(
          'USER_STATUS_CHANGED',
          'users',
          userId,
          `Status changed to ${status}. Reason: ${reason || 'Administrative action'}`
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${userId}`);
        throw err;
      }
    },
  },

  // Students
  students: {
    async getAll(): Promise<StudentDoc[]> {
      if (!auth.currentUser) {
        console.warn('[Firestore] Not signed in. Skipping unauthenticated query.');
        return [];
      }
      try {
        const snap = await getDocs(collection(db, 'students'));
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as StudentDoc));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'students');
        return [];
      }
    },
    async getById(id: string): Promise<StudentDoc | null> {
      try {
        const docSnap = await getDoc(doc(db, 'students', id));
        if (!docSnap.exists()) return null;
        return { id: docSnap.id, ...docSnap.data() } as StudentDoc;
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `students/${id}`);
        return null;
      }
    },
    async create(data: Omit<StudentDoc, 'id'>): Promise<StudentDoc> {
      const id = `std-${Date.now()}`;
      const payload: StudentDoc = { id, ...data, createdAt: new Date().toISOString() };
      try {
        await setDoc(doc(db, 'students', id), payload);
        await firestoreService.audit.log('STUDENT_ADMITTED', 'students', id, `Admitted pupil ${payload.firstName} ${payload.lastName}`);
        return payload;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `students/${id}`);
        throw err;
      }
    },
    async update(id: string, updates: Partial<StudentDoc>): Promise<void> {
      try {
        await updateDoc(doc(db, 'students', id), updates);
        await firestoreService.audit.log('STUDENT_UPDATED', 'students', id, `Updated student record`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `students/${id}`);
      }
    },
    async delete(id: string): Promise<void> {
      try {
        await deleteDoc(doc(db, 'students', id));
        await firestoreService.audit.log('STUDENT_DELETED', 'students', id, `Removed student from roster`);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `students/${id}`);
      }
    },
  },

  // Attendance
  attendance: {
    async getByDate(dateStr?: string, className?: string): Promise<AttendanceDoc[]> {
      if (!auth.currentUser) return [];
      const targetDate = dateStr || new Date().toISOString().split('T')[0];
      try {
        const snap = await getDocs(collection(db, 'attendance'));
        let list = snap.docs.map(d => ({ id: d.id, ...d.data() } as AttendanceDoc));
        list = list.filter(a => a.date === targetDate);
        if (className) {
          list = list.filter(a => a.className === className);
        }
        return list;
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'attendance');
        return [];
      }
    },
    async recordBatch(records: Omit<AttendanceDoc, 'id'>[]): Promise<void> {
      const batch = writeBatch(db);
      for (const rec of records) {
        const id = `att-${rec.studentId}-${rec.date}`;
        const ref = doc(db, 'attendance', id);
        batch.set(ref, { id, ...rec });
      }
      try {
        await batch.commit();
        await firestoreService.audit.log('DAILY_ATTENDANCE_RECORDED', 'attendance', 'batch', `Recorded roll call for ${records.length} pupils`);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'attendance');
      }
    },
  },

  // Visitors
  visitors: {
    async getAll(): Promise<VisitorDoc[]> {
      if (!auth.currentUser) return [];
      try {
        const snap = await getDocs(collection(db, 'visitors'));
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as VisitorDoc));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'visitors');
        return [];
      }
    },
    async create(data: Omit<VisitorDoc, 'id'>): Promise<VisitorDoc> {
      const id = `vis-${Date.now()}`;
      const payload: VisitorDoc = {
        id,
        ...data,
        status: 'ON_SITE',
        checkInTime: new Date().toISOString(),
        actualCheckIn: new Date().toISOString(),
      };
      try {
        await setDoc(doc(db, 'visitors', id), payload);
        await firestoreService.audit.log('VISITOR_BADGE_ISSUED', 'visitors', id, `Issued visitor badge to ${payload.visitorName}`);
        return payload;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `visitors/${id}`);
        throw err;
      }
    },
    async checkIn(id: string, badgeNumber: string): Promise<void> {
      try {
        await updateDoc(doc(db, 'visitors', id), {
          status: 'ON_SITE',
          badgeNumber,
          actualCheckIn: new Date().toISOString(),
        });
        await firestoreService.audit.log('VISITOR_SIGNED_IN', 'visitors', id, `Badge #${badgeNumber} scanned in`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `visitors/${id}`);
      }
    },
    async checkOut(id: string): Promise<void> {
      try {
        await updateDoc(doc(db, 'visitors', id), {
          status: 'CHECKED_OUT',
          checkOutTime: new Date().toISOString(),
        });
        await firestoreService.audit.log('VISITOR_DEPARTED', 'visitors', id, `Visitor pass returned`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `visitors/${id}`);
      }
    },
  },

  // Pickups
  pickups: {
    async getAll(): Promise<PickupDoc[]> {
      if (!auth.currentUser) return [];
      try {
        const snap = await getDocs(collection(db, 'pickups'));
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as PickupDoc));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'pickups');
        return [];
      }
    },
    async getForStudent(studentId: string): Promise<PickupDoc[]> {
      if (!auth.currentUser) return [];
      try {
        const pickupsQuery = query(
          collection(db, 'pickups'),
          where('studentId', '==', studentId),
        );
        const snap = await getDocs(pickupsQuery);
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as PickupDoc));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'pickups');
        return [];
      }
    },
  },

  // Messages / Circulars
  messages: {
    async getAll(category?: string): Promise<MessageDoc[]> {
      if (!auth.currentUser) return [];
      try {
        const snap = await getDocs(collection(db, 'messages'));
        let list = snap.docs.map(d => ({ id: d.id, ...d.data() } as MessageDoc));
        if (category && category !== 'ALL') {
          list = list.filter(m => m.category === category);
        }
        return list;
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'messages');
        return [];
      }
    },
    async create(data: Omit<MessageDoc, 'id'>): Promise<MessageDoc> {
      const id = `msg-${Date.now()}`;
      const payload: MessageDoc = { id, ...data, createdAt: new Date().toISOString() };
      try {
        await setDoc(doc(db, 'messages', id), payload);
        await firestoreService.audit.log('CIRCULAR_BROADCAST', 'messages', id, `Published broadcast notice: ${payload.title}`);
        return payload;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `messages/${id}`);
        throw err;
      }
    },
    async markRead(id: string, guardianId: string): Promise<void> {
      try {
        const docRef = doc(db, 'messages', id);
        const s = await getDoc(docRef);
        if (s.exists()) {
          const cur = s.data().readByGuardianIds || [];
          if (!cur.includes(guardianId)) {
            await updateDoc(docRef, { readByGuardianIds: [...cur, guardianId] });
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `messages/${id}`);
      }
    },
  },

  // Finance
  finance: {
    async getPayments(): Promise<PaymentDoc[]> {
      if (!auth.currentUser) return [];
      try {
        const snap = await getDocs(collection(db, 'payments'));
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as PaymentDoc));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'payments');
        return [];
      }
    },
    async recordPayment(data: Omit<PaymentDoc, 'id'>): Promise<PaymentDoc> {
      const id = `pay-${Date.now()}`;
      const payload: PaymentDoc = { id, ...data, createdAt: new Date().toISOString() };
      try {
        await setDoc(doc(db, 'payments', id), payload);
        await firestoreService.audit.log('TUITION_FEE_COLLECTED', 'payments', id, `Recorded payment GH₵ ${payload.amount} (Receipt #${payload.receiptNumber})`);
        return payload;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `payments/${id}`);
        throw err;
      }
    },
  },

  // Inventory
  inventory: {
    async getAll(): Promise<InventoryDoc[]> {
      if (!auth.currentUser) return [];
      try {
        const snap = await getDocs(collection(db, 'inventory'));
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryDoc));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'inventory');
        return [];
      }
    },
    async updateQuantity(id: string, change: number): Promise<void> {
      try {
        const ref = doc(db, 'inventory', id);
        const s = await getDoc(ref);
        if (s.exists()) {
          const next = Math.max(0, (s.data().quantity || 0) + change);
          await updateDoc(ref, { quantity: next });
          await firestoreService.audit.log('INVENTORY_ADJUSTED', 'inventory', id, `Quantity adjusted by ${change}`);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `inventory/${id}`);
      }
    },
  },

  // Requisitions
  requisitions: {
    async getAll(): Promise<RequisitionDoc[]> {
      if (!auth.currentUser) return [];
      try {
        const snap = await getDocs(collection(db, 'requisitions'));
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as RequisitionDoc));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'requisitions');
        return [];
      }
    },
    async create(data: Omit<RequisitionDoc, 'id'>): Promise<RequisitionDoc> {
      const id = `req-${Date.now()}`;
      const payload: RequisitionDoc = { id, ...data, status: 'PENDING', createdAt: new Date().toISOString() };
      try {
        await setDoc(doc(db, 'requisitions', id), payload);
        await firestoreService.audit.log('REQUISITION_FILED', 'requisitions', id, `Requisition filed for ${payload.itemDescription}`);
        return payload;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `requisitions/${id}`);
        throw err;
      }
    },
    async updateStatus(id: string, status: RequisitionDoc['status']): Promise<void> {
      try {
        await updateDoc(doc(db, 'requisitions', id), { status });
        await firestoreService.audit.log('REQUISITION_STATUS_UPDATED', 'requisitions', id, `Status updated to ${status}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `requisitions/${id}`);
      }
    },
  },

  // Assets
  assets: {
    async getAll(): Promise<AssetDoc[]> {
      if (!auth.currentUser) return [];
      try {
        const snap = await getDocs(collection(db, 'assets'));
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as AssetDoc));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'assets');
        return [];
      }
    },
  },

  // Incidents
  incidents: {
    async getAll(): Promise<IncidentDoc[]> {
      if (!auth.currentUser) return [];
      try {
        const snap = await getDocs(collection(db, 'incidents'));
        return snap.docs.map(d => ({ id: d.id, ...d.data() } as IncidentDoc));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'incidents');
        return [];
      }
    },
    async create(data: Omit<IncidentDoc, 'id'>): Promise<IncidentDoc> {
      const id = `inc-${Date.now()}`;
      const payload: IncidentDoc = { id, ...data, status: 'OPEN', createdAt: new Date().toISOString() };
      try {
        await setDoc(doc(db, 'incidents', id), payload);
        await firestoreService.audit.log('INCIDENT_REPORTED', 'incidents', id, `Incident logged: ${payload.title}`);
        return payload;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `incidents/${id}`);
        throw err;
      }
    },
  },

  // Audit Logs
  audit: {
    async getAll(): Promise<AuditLogDoc[]> {
      if (!auth.currentUser) return [];
      try {
        const snap = await getDocs(collection(db, 'audit_logs'));
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as AuditLogDoc));
        return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'audit_logs');
        return [];
      }
    },
    async log(action: string, resourceType: string, resourceId: string, reason?: string): Promise<void> {
      try {
        const user = auth.currentUser;
        const id = `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const logDoc: AuditLogDoc = {
          id,
          action,
          actorName: user?.displayName || user?.email || 'Authenticated User',
          actorRole: 'STAFF',
          actorUid: user?.uid || 'system',
          resourceType,
          resourceId,
          reason,
          timestamp: new Date().toISOString(),
        };
        await setDoc(doc(db, 'audit_logs', id), logDoc);
      } catch (e) {
        console.warn('[AuditLog] Write deferred:', e);
      }
    },
  },

};
