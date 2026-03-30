"use client";

import { create } from "zustand";
import {
  SAMPLE_CASES,
  type ClaimCase,
  type ExportArtifact,
  type ExportArtifactType,
  type FollowupTask,
  type FollowupTaskStatus,
  type SourceCitation,
  type WorkflowStep,
} from "./claims-data";

export type { WorkflowStep };

type EditableBriefField =
  | "claimSnapshot"
  | "incidentSummary"
  | "medicalStatus"
  | "workStatus"
  | "draftRationale";

const createId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const createAuditEntry = (
  action: string,
  actor: string,
  details: string,
  category: ClaimCase["auditLog"][number]["category"],
) => ({
  id: createId("al"),
  timestamp: new Date().toISOString(),
  action,
  actor,
  details,
  category,
});

const upsertTask = (
  tasks: FollowupTask[],
  task: Omit<FollowupTask, "id" | "createdAt">,
) => {
  const existingTask = tasks.find(
    (entry) =>
      entry.title === task.title &&
      entry.owner === task.owner &&
      entry.status !== "completed",
  );

  if (existingTask) {
    return tasks.map((entry) =>
      entry.id === existingTask.id
        ? {
            ...entry,
            ...task,
            status: entry.status === "completed" ? "completed" : task.status,
          }
        : entry,
    );
  }

  return [
    ...tasks,
    {
      ...task,
      id: createId("task"),
      createdAt: new Date().toISOString(),
    },
  ];
};

const upsertExportArtifact = (
  artifacts: ExportArtifact[],
  type: ExportArtifactType,
  actor: string,
) => {
  const existing = artifacts.find((artifact) => artifact.type === type);
  const labelMap: Record<ExportArtifactType, string> = {
    pdf_brief: "PDF Brief",
    claim_note: "Claim Note",
    structured_data: "Structured Data",
  };

  if (existing) {
    return artifacts.map((artifact) =>
      artifact.type === type
        ? {
            ...artifact,
            exportedAt: new Date().toISOString(),
            exportedBy: actor,
          }
        : artifact,
    );
  }

  return [
    ...artifacts,
    {
      id: createId("export"),
      type,
      label: labelMap[type],
      exportedAt: new Date().toISOString(),
      exportedBy: actor,
    },
  ];
};

interface ClaimsStore {
  cases: ClaimCase[];
  currentCaseId: string;
  currentStep: WorkflowStep;
  selectedCitation: SourceCitation | null;
  isCitationModalOpen: boolean;
  setCurrentCase: (caseId: string) => void;
  setCurrentStep: (step: WorkflowStep) => void;
  openCitation: (citation: SourceCitation) => void;
  closeCitation: () => void;
  getCurrentCase: () => ClaimCase | undefined;
  approveReview: (reviewerName: string, notes?: string) => void;
  approveManualHandoff: (reviewerName: string, notes?: string) => void;
  requestFollowup: (reviewerName: string, notes: string) => void;
  sendBackReview: (reviewerName: string, notes?: string) => void;
  resolveIssue: (issueId: string, resolvedBy: string) => void;
  dismissIssue: (issueId: string, resolvedBy: string) => void;
  requestIssueFollowup: (issueId: string, requestedBy: string, note?: string) => void;
  updateBriefField: (field: EditableBriefField, value: string, editedBy: string) => void;
  addFollowupTask: (
    task: Omit<FollowupTask, "id" | "createdAt">,
    actor: string,
    auditDetails?: string,
  ) => void;
  updateFollowupTaskStatus: (
    taskId: string,
    status: FollowupTaskStatus,
    actor: string,
  ) => void;
  mockExport: (type: ExportArtifactType, actor: string) => void;
  mockCopyClaimId: (actor: string) => string | undefined;
  logAction: (
    action: string,
    actor: string,
    details: string,
    category: ClaimCase["auditLog"][number]["category"],
  ) => void;
}

const updateCurrentCase = (
  state: ClaimsStore,
  updater: (claim: ClaimCase) => ClaimCase,
) =>
  state.cases.map((claim) =>
    claim.id === state.currentCaseId ? updater(claim) : claim,
  );

export const useClaimsStore = create<ClaimsStore>((set, get) => ({
  cases: SAMPLE_CASES,
  currentCaseId: SAMPLE_CASES[0].id,
  currentStep: "intake",
  selectedCitation: null,
  isCitationModalOpen: false,

  setCurrentCase: (caseId: string) => {
    const targetCase = get().cases.find((claim) => claim.id === caseId);
    set({
      currentCaseId: caseId,
      currentStep: targetCase?.currentStep || "intake",
    });
  },

  setCurrentStep: (step: WorkflowStep) =>
    set((state) => ({
      currentStep: step,
      cases: updateCurrentCase(state, (claim) => ({
        ...claim,
        currentStep: step,
      })),
    })),

  openCitation: (citation: SourceCitation) =>
    set({
      selectedCitation: citation,
      isCitationModalOpen: true,
    }),

  closeCitation: () =>
    set({
      selectedCitation: null,
      isCitationModalOpen: false,
    }),

  getCurrentCase: () => {
    const state = get();
    return state.cases.find((claim) => claim.id === state.currentCaseId);
  },

  approveReview: (reviewerName: string, notes?: string) =>
    set((state) => ({
      cases: updateCurrentCase(state, (claim) => ({
        ...claim,
        outcome: "approved_for_export",
        currentStep: "audit",
        reviewHistory: [
          ...claim.reviewHistory,
          {
            action: "approved",
            reviewerName,
            timestamp: new Date().toISOString(),
            notes,
          },
        ],
        auditLog: [
          ...claim.auditLog,
          createAuditEntry(
            "Brief approved",
            reviewerName,
            notes || "Adjuster approved the claim brief for export.",
            "review",
          ),
        ],
      })),
      currentStep: "audit",
    })),

  approveManualHandoff: (reviewerName: string, notes?: string) =>
    set((state) => ({
      cases: updateCurrentCase(state, (claim) => ({
        ...claim,
        outcome: "manual_followup",
        currentStep: "audit",
        reviewHistory: [
          ...claim.reviewHistory,
          {
            action: "approved",
            reviewerName,
            timestamp: new Date().toISOString(),
            notes,
          },
        ],
        auditLog: [
          ...claim.auditLog,
          createAuditEntry(
            "Manual handoff approved",
            reviewerName,
            notes || "Manual follow-up plan approved in lieu of AI brief generation.",
            "review",
          ),
        ],
      })),
      currentStep: "audit",
    })),

  requestFollowup: (reviewerName: string, notes: string) =>
    set((state) => ({
      cases: updateCurrentCase(state, (claim) => ({
        ...claim,
        outcome: "manual_followup",
        currentStep: "audit",
        followupTasks: upsertTask(claim.followupTasks, {
          title: "Adjuster-requested follow-up package",
          owner: claim.assignedTo,
          dueLabel: "Before final approval",
          channel: "Adjuster review",
          status: "open",
          notes,
        }),
        reviewHistory: [
          ...claim.reviewHistory,
          {
            action: "followup_requested",
            reviewerName,
            timestamp: new Date().toISOString(),
            notes,
          },
        ],
        auditLog: [
          ...claim.auditLog,
          createAuditEntry(
            "Follow-up requested",
            reviewerName,
            notes,
            "review",
          ),
        ],
      })),
      currentStep: "audit",
    })),

  sendBackReview: (reviewerName: string, notes?: string) =>
    set((state) => ({
      cases: updateCurrentCase(state, (claim) => ({
        ...claim,
        outcome: "pending_review",
        currentStep: "brief",
        reviewHistory: [
          ...claim.reviewHistory,
          {
            action: "sent_back",
            reviewerName,
            timestamp: new Date().toISOString(),
            notes,
          },
        ],
        auditLog: [
          ...claim.auditLog,
          createAuditEntry(
            "Brief sent back",
            reviewerName,
            notes || "Adjuster routed the draft back for revision.",
            "review",
          ),
        ],
      })),
      currentStep: "brief",
    })),

  resolveIssue: (issueId: string, resolvedBy: string) =>
    set((state) => ({
      cases: updateCurrentCase(state, (claim) => {
        const issue = claim.issues.find((entry) => entry.id === issueId);

        return {
          ...claim,
          issues: claim.issues.map((entry) =>
            entry.id === issueId
              ? {
                  ...entry,
                  status: "resolved",
                  resolvedBy,
                  resolvedAt: new Date().toISOString(),
                }
              : entry,
          ),
          auditLog: [
            ...claim.auditLog,
            createAuditEntry(
              "Issue resolved",
              resolvedBy,
              issue ? issue.title : `Issue ${issueId} marked as resolved.`,
              "issue",
            ),
          ],
        };
      }),
    })),

  dismissIssue: (issueId: string, resolvedBy: string) =>
    set((state) => ({
      cases: updateCurrentCase(state, (claim) => {
        const issue = claim.issues.find((entry) => entry.id === issueId);

        return {
          ...claim,
          issues: claim.issues.map((entry) =>
            entry.id === issueId
              ? {
                  ...entry,
                  status: "dismissed",
                  resolvedBy,
                  resolvedAt: new Date().toISOString(),
                }
              : entry,
          ),
          auditLog: [
            ...claim.auditLog,
            createAuditEntry(
              "Issue dismissed",
              resolvedBy,
              issue ? issue.title : `Issue ${issueId} dismissed.`,
              "issue",
            ),
          ],
        };
      }),
    })),

  requestIssueFollowup: (
    issueId: string,
    requestedBy: string,
    note?: string,
  ) =>
    set((state) => ({
      cases: updateCurrentCase(state, (claim) => {
        const issue = claim.issues.find((entry) => entry.id === issueId);
        if (!issue) {
          return claim;
        }

        return {
          ...claim,
          outcome: "manual_followup",
          issues: claim.issues.map((entry) =>
            entry.id === issueId
              ? {
                  ...entry,
                  status: "needs_followup",
                  resolvedBy: requestedBy,
                  resolvedAt: new Date().toISOString(),
                }
              : entry,
          ),
          followupTasks: upsertTask(claim.followupTasks, {
            title: issue.suggestedAction,
            owner: claim.assignedTo,
            dueLabel: claim.caseType === "failure" ? "Today" : "Before approval",
            channel: "Manual outreach",
            status: "open",
            notes: note || issue.description,
          }),
          auditLog: [
            ...claim.auditLog,
            createAuditEntry(
              "Issue routed to follow-up",
              requestedBy,
              note || issue.suggestedAction,
              "issue",
            ),
          ],
        };
      }),
    })),

  updateBriefField: (
    field: EditableBriefField,
    value: string,
    editedBy: string,
  ) =>
    set((state) => ({
      cases: updateCurrentCase(state, (claim) => {
        if (!claim.brief) {
          return claim;
        }

        return {
          ...claim,
          brief: {
            ...claim.brief,
            [field]: value,
            isEdited: true,
            lastEditedBy: editedBy,
            lastEditedAt: new Date().toISOString(),
          },
          auditLog: [
            ...claim.auditLog,
            createAuditEntry(
              "Brief edited",
              editedBy,
              `${String(field)} updated during review.`,
              "edit",
            ),
          ],
        };
      }),
    })),

  addFollowupTask: (
    task: Omit<FollowupTask, "id" | "createdAt">,
    actor: string,
    auditDetails?: string,
  ) =>
    set((state) => ({
      cases: updateCurrentCase(state, (claim) => ({
        ...claim,
        outcome: "manual_followup",
        followupTasks: upsertTask(claim.followupTasks, task),
        auditLog: [
          ...claim.auditLog,
          createAuditEntry(
            "Follow-up task created",
            actor,
            auditDetails || `${task.title} assigned to ${task.owner}.`,
            "review",
          ),
        ],
      })),
    })),

  updateFollowupTaskStatus: (
    taskId: string,
    status: FollowupTaskStatus,
    actor: string,
  ) =>
    set((state) => ({
      cases: updateCurrentCase(state, (claim) => ({
        ...claim,
        followupTasks: claim.followupTasks.map((task) =>
          task.id === taskId ? { ...task, status } : task,
        ),
        auditLog: [
          ...claim.auditLog,
          createAuditEntry(
            "Follow-up task updated",
            actor,
            `Task ${taskId} moved to ${status.replace("_", " ")}.`,
            "review",
          ),
        ],
      })),
    })),

  mockExport: (type: ExportArtifactType, actor: string) =>
    set((state) => ({
      cases: updateCurrentCase(state, (claim) => ({
        ...claim,
        outcome: "approved_for_export",
        exportArtifacts: upsertExportArtifact(claim.exportArtifacts, type, actor),
        auditLog: [
          ...claim.auditLog,
          createAuditEntry(
            "Export generated",
            actor,
            `${type.replace("_", " ")} export generated from approved claim packet.`,
            "export",
          ),
        ],
      })),
      currentStep: "audit",
    })),

  mockCopyClaimId: (actor: string) => {
    const claim = get().getCurrentCase();
    if (!claim) {
      return undefined;
    }

    get().logAction(
      "Claim ID copied",
      actor,
      `${claim.claimNumber} copied from the audit workspace.`,
      "review",
    );
    return claim.claimNumber;
  },

  logAction: (
    action: string,
    actor: string,
    details: string,
    category: ClaimCase["auditLog"][number]["category"],
  ) =>
    set((state) => ({
      cases: updateCurrentCase(state, (claim) => ({
        ...claim,
        auditLog: [...claim.auditLog, createAuditEntry(action, actor, details, category)],
      })),
    })),
}));
