import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  schools: defineTable({
    name: v.string(),
  }),
  classes: defineTable({
    schoolId: v.id("schools"),
    name: v.string(),
  }).index("by_school", ["schoolId"]),
  students: defineTable({
    schoolId: v.id("schools"),
    classId: v.id("classes"),
    displayName: v.string(),
    status: v.union(v.literal("ACTIVE"), v.literal("INACTIVE")),
  })
    .index("by_class", ["classId"])
    .index("by_school", ["schoolId"]),
  memberships: defineTable({
    authSubject: v.string(),
    schoolId: v.id("schools"),
    role: v.union(v.literal("TEACHER"), v.literal("PARENT")),
    status: v.union(v.literal("ACTIVE"), v.literal("SUSPENDED")),
  })
    .index("by_auth_subject", ["authSubject"])
    .index("by_subject_and_school", ["authSubject", "schoolId"]),
  teacherAssignments: defineTable({
    membershipId: v.id("memberships"),
    classId: v.id("classes"),
  })
    .index("by_membership", ["membershipId"])
    .index("by_membership_and_class", ["membershipId", "classId"]),
  guardianLinks: defineTable({
    membershipId: v.id("memberships"),
    studentId: v.id("students"),
    status: v.union(v.literal("ACTIVE"), v.literal("REVOKED")),
  })
    .index("by_membership", ["membershipId"])
    .index("by_student", ["studentId"]),
  attendance: defineTable({
    schoolId: v.id("schools"),
    classId: v.id("classes"),
    studentId: v.id("students"),
    localDate: v.string(),
    status: v.union(
      v.literal("PRESENT"),
      v.literal("ABSENT"),
      v.literal("LATE"),
      v.literal("EXCUSED"),
    ),
    notes: v.optional(v.string()),
    recordedByMembershipId: v.id("memberships"),
    recordedAt: v.number(),
  })
    .index("by_class_date", ["classId", "localDate"])
    .index("by_student_date", ["studentId", "localDate"]),
  auditEvents: defineTable({
    schoolId: v.id("schools"),
    actorMembershipId: v.id("memberships"),
    action: v.literal("ATTENDANCE_RECORDED"),
    studentId: v.id("students"),
    classId: v.id("classes"),
    localDate: v.string(),
    previousStatus: v.optional(
      v.union(
        v.literal("PRESENT"),
        v.literal("ABSENT"),
        v.literal("LATE"),
        v.literal("EXCUSED"),
      ),
    ),
    resultingStatus: v.union(
      v.literal("PRESENT"),
      v.literal("ABSENT"),
      v.literal("LATE"),
      v.literal("EXCUSED"),
    ),
    occurredAt: v.number(),
  })
    .index("by_school", ["schoolId"])
    .index("by_student_date", ["studentId", "localDate"]),
});
