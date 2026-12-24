import { v } from "convex/values";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

const attendanceStatus = v.union(
  v.literal("PRESENT"),
  v.literal("ABSENT"),
  v.literal("LATE"),
  v.literal("EXCUSED"),
);

function assertValidDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("Date must use YYYY-MM-DD format.");
  }
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error("Date must be a valid calendar date.");
  }
}

async function getMembership(
  ctx: QueryCtx | MutationCtx,
  role: "TEACHER" | "PARENT",
  schoolId: Id<"schools">,
) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Authentication required.");
  }

  const membership = await ctx.db
    .query("memberships")
    .withIndex("by_subject_and_school", (q) =>
      q.eq("authSubject", identity.subject).eq("schoolId", schoolId),
    )
    .filter((q) => q.and(q.eq(q.field("role"), role), q.eq(q.field("status"), "ACTIVE")))
    .first();
  if (!membership) {
    throw new Error("Access denied.");
  }
  return membership;
}

export const teacherClassRegister = query({
  args: {
    classId: v.id("classes"),
    localDate: v.string(),
  },
  handler: async (ctx, args) => {
    assertValidDate(args.localDate);
    const classRecord = await ctx.db.get(args.classId);
    if (!classRecord) {
      throw new Error("Access denied.");
    }

    const membership = await getMembership(ctx, "TEACHER", classRecord.schoolId);
    const assignment = await ctx.db
      .query("teacherAssignments")
      .withIndex("by_membership_and_class", (q) =>
        q.eq("membershipId", membership._id).eq("classId", args.classId),
      )
      .unique();
    if (!assignment) {
      throw new Error("You are not assigned to this class.");
    }

    const students = await ctx.db
      .query("students")
      .withIndex("by_class", (q: any) => q.eq("classId", args.classId))
      .collect();
    const activeStudents = students.filter((student: any) => student.status === "ACTIVE");
    const attendance = await ctx.db
      .query("attendance")
      .withIndex("by_class_date", (q: any) =>
        q.eq("classId", args.classId).eq("localDate", args.localDate),
      )
      .collect();
    const byStudentId = new Map(attendance.map((record) => [record.studentId, record]));

    return {
      className: classRecord.name,
      localDate: args.localDate,
      students: activeStudents.map((student) => {
        const record = byStudentId.get(student._id);
        return {
          studentId: student._id,
          displayName: student.displayName,
          status: record?.status ?? null,
          notes: record?.notes ?? null,
        };
      }),
    };
  },
});

export const myTeacherClasses = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required.");
    }

    const memberships = await ctx.db
      .query("memberships")
      .withIndex("by_auth_subject", (q) => q.eq("authSubject", identity.subject))
      .collect();
    const teacherMemberships = memberships.filter(
      (membership) => membership.role === "TEACHER" && membership.status === "ACTIVE",
    );
    const assignments = await Promise.all(
      teacherMemberships.map((membership) =>
        ctx.db
          .query("teacherAssignments")
          .withIndex("by_membership", (q) => q.eq("membershipId", membership._id))
          .collect()
          .then((records) =>
            records.map((assignment) => ({ assignment, schoolId: membership.schoolId })),
          ),
      ),
    );
    const classes = await Promise.all(
      assignments.flat().map(async ({ assignment, schoolId }) => {
        const classRecord = await ctx.db.get(assignment.classId);
        if (!classRecord || classRecord.schoolId !== schoolId) {
          return null;
        }
        return {
          classId: classRecord._id,
          className: classRecord.name,
        };
      }),
    );
    const uniqueClasses = new Map(
      classes
        .filter((classRecord) => classRecord !== null)
        .map((classRecord) => [classRecord.classId, classRecord]),
    );

    return [...uniqueClasses.values()].sort((left, right) =>
      left.className.localeCompare(right.className),
    );
  },
});

export const recordClassAttendance = mutation({
  args: {
    classId: v.id("classes"),
    localDate: v.string(),
    records: v.array(
      v.object({
        studentId: v.id("students"),
        status: attendanceStatus,
        notes: v.optional(v.string()),
      }),
    ),
  },
  handler: async (ctx, args) => {
    assertValidDate(args.localDate);
    if (args.records.length === 0 || args.records.length > 100) {
      throw new Error("Submit between 1 and 100 attendance records.");
    }
    if (new Set(args.records.map((record) => record.studentId)).size !== args.records.length) {
      throw new Error("A student can appear only once in an attendance submission.");
    }
    if (args.records.some((record) => (record.notes?.length ?? 0) > 500)) {
      throw new Error("Attendance notes must be 500 characters or fewer.");
    }

    const classRecord = await ctx.db.get(args.classId);
    if (!classRecord) {
      throw new Error("Access denied.");
    }
    const membership = await getMembership(ctx, "TEACHER", classRecord.schoolId);
    const assignment = await ctx.db
      .query("teacherAssignments")
      .withIndex("by_membership_and_class", (q) =>
        q.eq("membershipId", membership._id).eq("classId", args.classId),
      )
      .unique();
    if (!assignment) {
      throw new Error("You are not assigned to this class.");
    }

    const recordedAt = Date.now();
    let createdCount = 0;
    for (const record of args.records) {
      const student = await ctx.db.get(record.studentId);
      if (
        !student ||
        student.schoolId !== classRecord.schoolId ||
        student.classId !== args.classId ||
        student.status !== "ACTIVE"
      ) {
        throw new Error("Every attendance record must belong to an active student in this class.");
      }

      const existing = await ctx.db
        .query("attendance")
        .withIndex("by_student_date", (q) =>
          q.eq("studentId", record.studentId).eq("localDate", args.localDate),
        )
        .unique();
      if (existing) {
        if (existing.classId !== args.classId) {
          throw new Error("Attendance has already been recorded for this student on this date.");
        }
        if (existing.status !== record.status || existing.notes !== record.notes) {
          throw new Error(
            "Attendance has already been recorded; submit a correction request instead of overwriting history.",
          );
        }
        continue;
      }

      await ctx.db.insert("attendance", {
        schoolId: classRecord.schoolId,
        classId: args.classId,
        studentId: record.studentId,
        localDate: args.localDate,
        status: record.status,
        notes: record.notes,
        recordedByMembershipId: membership._id,
        recordedAt,
      });
      await ctx.db.insert("auditEvents", {
        schoolId: classRecord.schoolId,
        actorMembershipId: membership._id,
        action: "ATTENDANCE_RECORDED",
        studentId: record.studentId,
        classId: args.classId,
        localDate: args.localDate,
        resultingStatus: record.status,
        occurredAt: recordedAt,
      });
      createdCount += 1;
    }

    return { createdCount, submittedCount: args.records.length };
  },
});

export const myWardAttendance = query({
  args: {
    localDate: v.string(),
  },
  handler: async (ctx, args) => {
    assertValidDate(args.localDate);
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Authentication required.");
    }
    const memberships = await ctx.db
      .query("memberships")
      .withIndex("by_auth_subject", (q) => q.eq("authSubject", identity.subject))
      .collect();
    const parentMemberships = memberships.filter(
      (candidate) => candidate.role === "PARENT" && candidate.status === "ACTIVE",
    );
    if (parentMemberships.length === 0) {
      throw new Error("Access denied.");
    }

    const wardResults = await Promise.all(
      parentMemberships.map(async (membership) => {
        const links = await ctx.db
          .query("guardianLinks")
          .withIndex("by_membership", (q) => q.eq("membershipId", membership._id))
          .collect();
        const activeLinks = links.filter((link) => link.status === "ACTIVE");
        return Promise.all(activeLinks.map(async (link) => {
        const student = await ctx.db.get(link.studentId);
        if (!student || student.schoolId !== membership.schoolId) {
          return null;
        }
        const record = await ctx.db
          .query("attendance")
          .withIndex("by_student_date", (q) =>
            q.eq("studentId", student._id).eq("localDate", args.localDate),
          )
          .unique();
        return {
          studentId: student._id,
          displayName: student.displayName,
          classId: student.classId,
          localDate: args.localDate,
          status: record?.status ?? null,
          recordedAt: record?.recordedAt ?? null,
        };
        }));
      }),
    );
    return wardResults.flat().filter((ward) => ward !== null);
  },
});
