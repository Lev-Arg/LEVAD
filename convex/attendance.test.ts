import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { convexTest } from "convex-test";
import { api } from "./_generated/api";
import schema from "./schema";
import { modules } from "./test.setup";

const identity = (subject: string) => ({
  issuer: "https://securetoken.google.com/test-project",
  subject,
  tokenIdentifier: `https://securetoken.google.com/test-project|${subject}`,
});

describe("teacher attendance shared with parents", () => {
  it("allows an assigned teacher to record attendance and only linked parents to read it", async () => {
    const t = convexTest(schema, modules);
    const setup = await t.run(async (ctx) => {
      const schoolId = await ctx.db.insert("schools", { name: "North School" });
      const otherSchoolId = await ctx.db.insert("schools", { name: "South School" });
      const classId = await ctx.db.insert("classes", { schoolId, name: "Class 5" });
      const otherClassId = await ctx.db.insert("classes", { schoolId: otherSchoolId, name: "Class 5" });
      const studentId = await ctx.db.insert("students", {
        schoolId,
        classId,
        displayName: "Amina Doe",
        status: "ACTIVE",
      });
      const unrelatedStudentId = await ctx.db.insert("students", {
        schoolId,
        classId,
        displayName: "Kofi Roe",
        status: "ACTIVE",
      });
      const otherSchoolStudentId = await ctx.db.insert("students", {
        schoolId: otherSchoolId,
        classId: otherClassId,
        displayName: "Kojo Roe",
        status: "ACTIVE",
      });
      const teacherMembershipId = await ctx.db.insert("memberships", {
        authSubject: "teacher-uid",
        schoolId,
        role: "TEACHER",
        status: "ACTIVE",
      });
      const parentMembershipId = await ctx.db.insert("memberships", {
        authSubject: "parent-uid",
        schoolId,
        role: "PARENT",
        status: "ACTIVE",
      });
      await ctx.db.insert("teacherAssignments", { membershipId: teacherMembershipId, classId });
      await ctx.db.insert("guardianLinks", {
        membershipId: parentMembershipId,
        studentId,
        status: "ACTIVE",
      });
      return { classId, studentId, unrelatedStudentId, otherSchoolStudentId };
    });

    const teacher = t.withIdentity(identity("teacher-uid"));
    const parent = t.withIdentity(identity("parent-uid"));
    assert.deepEqual(await teacher.query(api.attendance.myTeacherClasses, {}), [
      { classId: setup.classId, className: "Class 5" },
    ]);
    assert.deepEqual(await parent.query(api.attendance.myTeacherClasses, {}), []);
    const attendanceArgs = {
      classId: setup.classId,
      localDate: "2026-11-05",
      records: [
        { studentId: setup.studentId, status: "PRESENT" as const },
        { studentId: setup.unrelatedStudentId, status: "ABSENT" as const },
      ],
    };

    const result = await teacher.mutation(api.attendance.recordClassAttendance, attendanceArgs);
    assert.deepEqual(result, { createdCount: 2, submittedCount: 2 });
    assert.deepEqual(
      await teacher.mutation(api.attendance.recordClassAttendance, attendanceArgs),
      { createdCount: 0, submittedCount: 2 },
    );

    const register = await teacher.query(api.attendance.teacherClassRegister, {
      classId: setup.classId,
      localDate: "2026-11-05",
    });
    assert.deepEqual(register.students, [
      {
        studentId: setup.studentId,
        displayName: "Amina Doe",
        status: "PRESENT",
        notes: null,
      },
      {
        studentId: setup.unrelatedStudentId,
        displayName: "Kofi Roe",
        status: "ABSENT",
        notes: null,
      },
    ]);

    const wards = await parent.query(api.attendance.myWardAttendance, {
      localDate: "2026-11-05",
    });
    assert.equal(wards.length, 1);
    assert.deepEqual(
      {
        studentId: wards[0].studentId,
        displayName: wards[0].displayName,
        classId: wards[0].classId,
        localDate: wards[0].localDate,
        status: wards[0].status,
      },
      {
        studentId: setup.studentId,
        displayName: "Amina Doe",
        classId: setup.classId,
        localDate: "2026-11-05",
        status: "PRESENT",
      },
    );
    assert.equal(typeof wards[0].recordedAt, "number");
    assert.equal(wards.some((ward) => ward.studentId === setup.unrelatedStudentId), false);
    assert.equal(wards.some((ward) => ward.studentId === setup.otherSchoolStudentId), false);

    const auditEvents = await t.run((ctx) => ctx.db.query("auditEvents").collect());
    assert.equal(auditEvents.length, 2);
    assert.equal(auditEvents.some((event) => (
      event.action === "ATTENDANCE_RECORDED" &&
      event.studentId === setup.studentId &&
      event.resultingStatus === "PRESENT"
    )), true);
  });

  it("rejects unassigned teachers, parents attempting to write, and attempts to overwrite attendance", async () => {
    const t = convexTest(schema, modules);
    const setup = await t.run(async (ctx) => {
      const schoolId = await ctx.db.insert("schools", { name: "North School" });
      const classId = await ctx.db.insert("classes", { schoolId, name: "Class 5" });
      const anotherClassId = await ctx.db.insert("classes", { schoolId, name: "Class 6" });
      const studentId = await ctx.db.insert("students", {
        schoolId,
        classId,
        displayName: "Amina Doe",
        status: "ACTIVE",
      });
      const anotherClassStudentId = await ctx.db.insert("students", {
        schoolId,
        classId: anotherClassId,
        displayName: "Esi Roe",
        status: "ACTIVE",
      });
      const teacherMembershipId = await ctx.db.insert("memberships", {
        authSubject: "teacher-uid",
        schoolId,
        role: "TEACHER",
        status: "ACTIVE",
      });
      const parentMembershipId = await ctx.db.insert("memberships", {
        authSubject: "parent-uid",
        schoolId,
        role: "PARENT",
        status: "ACTIVE",
      });
      await ctx.db.insert("guardianLinks", {
        membershipId: parentMembershipId,
        studentId,
        status: "ACTIVE",
      });
      return { classId, studentId, anotherClassStudentId };
    });

    const args = {
      classId: setup.classId,
      localDate: "2026-11-05",
      records: [{ studentId: setup.studentId, status: "PRESENT" as const }],
    };

    await assert.rejects(
      t.withIdentity(identity("teacher-uid")).mutation(api.attendance.recordClassAttendance, args),
      /not assigned to this class/,
    );
    await assert.rejects(
      t.withIdentity(identity("parent-uid")).mutation(api.attendance.recordClassAttendance, args),
      /Access denied/,
    );

    await t.run(async (ctx) => {
      const teacherMembership = await ctx.db
        .query("memberships")
        .withIndex("by_auth_subject", (q) => q.eq("authSubject", "teacher-uid"))
        .unique();
      if (!teacherMembership) throw new Error("Test teacher membership missing");
      await ctx.db.insert("teacherAssignments", {
        membershipId: teacherMembership._id,
        classId: setup.classId,
      });
    });
    const teacher = t.withIdentity(identity("teacher-uid"));
    await assert.rejects(
      teacher.mutation(api.attendance.recordClassAttendance, {
        ...args,
        records: [
          { studentId: setup.studentId, status: "PRESENT" as const },
          { studentId: setup.anotherClassStudentId, status: "ABSENT" as const },
        ],
      }),
      /Every attendance record must belong/,
    );
    assert.equal(
      await t.run((ctx) => ctx.db.query("attendance").collect()).then((records) => records.length),
      0,
    );
    await teacher.mutation(api.attendance.recordClassAttendance, args);
    await assert.rejects(
      teacher.mutation(api.attendance.recordClassAttendance, {
        ...args,
        records: [{ studentId: setup.studentId, status: "ABSENT" as const }],
      }),
      /submit a correction request/,
    );
  });

  it("does not allow cross-school class reads or invalid dates", async () => {
    const t = convexTest(schema, modules);
    const setup = await t.run(async (ctx) => {
      const schoolId = await ctx.db.insert("schools", { name: "North School" });
      const otherSchoolId = await ctx.db.insert("schools", { name: "South School" });
      const otherClassId = await ctx.db.insert("classes", { schoolId: otherSchoolId, name: "Class 5" });
      const teacherMembershipId = await ctx.db.insert("memberships", {
        authSubject: "teacher-uid",
        schoolId,
        role: "TEACHER",
        status: "ACTIVE",
      });
      await ctx.db.insert("teacherAssignments", {
        membershipId: teacherMembershipId,
        classId: otherClassId,
      });
      return { otherClassId };
    });

    const teacher = t.withIdentity(identity("teacher-uid"));
    await assert.rejects(
      teacher.query(api.attendance.teacherClassRegister, {
        classId: setup.otherClassId,
        localDate: "2026-11-05",
      }),
      /Access denied/,
    );
    await assert.rejects(
      teacher.query(api.attendance.teacherClassRegister, {
        classId: setup.otherClassId,
        localDate: "2026-13-40",
      }),
      /valid calendar date/,
    );
  });
});
