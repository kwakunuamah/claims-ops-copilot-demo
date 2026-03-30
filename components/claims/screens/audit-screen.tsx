"use client";

import { cn } from "@/lib/utils";
import {
  type AuditLogEntry,
  type ClaimCase,
  getExportArtifactLabel,
  getFollowupStatusColor,
  getFollowupStatusLabel,
  getOutcomeColor,
  getOutcomeLabel,
  formatDate,
  formatTimestamp,
} from "@/lib/claims-data";
import { useClaimsStore } from "@/lib/claims-store";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Edit3,
  FileSearch,
  FileText,
  History,
  Printer,
  Send,
  Shield,
  Upload,
  User,
  AlertCircle,
} from "lucide-react";

interface AuditScreenProps {
  claim: ClaimCase;
}

function getAuditIcon(category: AuditLogEntry["category"]) {
  switch (category) {
    case "upload":
      return <Upload className="h-4 w-4" />;
    case "extraction":
      return <FileSearch className="h-4 w-4" />;
    case "issue":
      return <AlertCircle className="h-4 w-4" />;
    case "edit":
      return <Edit3 className="h-4 w-4" />;
    case "review":
      return <CheckCircle2 className="h-4 w-4" />;
    case "export":
      return <Send className="h-4 w-4" />;
    default:
      return <Clock className="h-4 w-4" />;
  }
}

function getAuditColor(category: AuditLogEntry["category"]) {
  switch (category) {
    case "upload":
      return "text-primary bg-primary/10";
    case "extraction":
      return "text-info bg-info/10";
    case "issue":
      return "text-warning-foreground bg-warning/10";
    case "edit":
      return "text-muted-foreground bg-muted";
    case "review":
      return "text-success bg-success/10";
    case "export":
      return "text-primary bg-primary/10";
    default:
      return "text-muted-foreground bg-muted";
  }
}

export function AuditScreen({ claim }: AuditScreenProps) {
  const { mockExport, mockCopyClaimId, logAction, updateFollowupTaskStatus } = useClaimsStore();
  const lastApproval = [...claim.reviewHistory].reverse().find((review) => review.action === "approved");
  const isManualFlow = claim.outcome === "manual_followup";
  const hasApproval = Boolean(lastApproval);

  const groupedLog = claim.auditLog.reduce<Record<string, AuditLogEntry[]>>((accumulator, entry) => {
    const date = formatDate(entry.timestamp);
    if (!accumulator[date]) {
      accumulator[date] = [];
    }
    accumulator[date].push(entry);
    return accumulator;
  }, {});

  const handleCopyClaimId = async () => {
    const claimId = mockCopyClaimId("Sarah Chen");
    if (!claimId) {
      return;
    }

    try {
      await navigator.clipboard.writeText(claimId);
    } catch {
      // Keep the demo flowing even if clipboard access is unavailable.
    }

    toast({
      title: "Claim ID copied",
      description: `${claimId} was copied and the action was recorded in the audit log.`,
    });
  };

  const handlePrint = () => {
    logAction("Print requested", "Sarah Chen", "Print preview requested from the audit workspace.", "export");
    toast({
      title: "Print preview stub",
      description: "Print is represented as a stub in this prototype, but the action is still logged.",
    });
  };

  const handleExport = (type: "pdf_brief" | "claim_note" | "structured_data") => {
    mockExport(type, "Sarah Chen");
    toast({
      title: `${getExportArtifactLabel(type)} generated`,
      description: "The export is mocked locally and now appears in the audit trail.",
    });
  };

  const handleTaskStatus = (taskId: string, status: "in_progress" | "completed") => {
    updateFollowupTaskStatus(taskId, status, "Sarah Chen");
    toast({
      title: status === "completed" ? "Follow-up task completed" : "Follow-up task started",
      description: "The task status was updated and captured in the audit trail.",
    });
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="flex h-full">
        <div className="flex-1 overflow-auto p-6">
          <div className="mx-auto max-w-4xl space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-xl font-semibold text-foreground">Audit Log & Outcome</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  This screen proves what the system produced, what a human approved, and what happens next.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="gap-1" onClick={handlePrint}>
                  <Printer className="h-3 w-3" />
                  Print
                </Button>
                <Button variant="outline" size="sm" className="gap-1" onClick={handleCopyClaimId}>
                  <Copy className="h-3 w-3" />
                  Copy ID
                </Button>
              </div>
            </div>

            <Card className={cn(
              "border",
              isManualFlow
                ? "border-warning/30 bg-warning/5"
                : hasApproval
                  ? "border-success/30 bg-success/5"
                  : "border-primary/20 bg-primary/5",
            )}>
              <CardContent className="py-4">
                <div className="flex items-center gap-4">
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-2xl",
                      isManualFlow
                        ? "bg-warning/15 text-warning-foreground"
                        : hasApproval
                          ? "bg-success/15 text-success"
                          : "bg-primary/15 text-primary",
                    )}
                  >
                    {isManualFlow ? <AlertCircle className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-medium text-foreground">
                        {isManualFlow
                          ? "Manual follow-up outcome"
                          : hasApproval
                            ? "Brief approved"
                            : "Awaiting final outcome"}
                      </h3>
                      <Badge variant="outline" className={cn("text-xs", getOutcomeColor(claim.outcome))}>
                        {getOutcomeLabel(claim.outcome)}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {isManualFlow
                        ? "The AI stopped safely, the reviewer approved the manual path, and the queue now owns the next steps."
                        : hasApproval
                          ? `Approved by ${lastApproval?.reviewerName} on ${lastApproval ? formatTimestamp(lastApproval.timestamp) : "N/A"}`
                          : "The packet is still in progress. Continue review or follow-up before export."}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {isManualFlow ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Manual handoff package</CardTitle>
                  <CardDescription>
                    This is the safe fallback artifact for incomplete or unreliable claim packets.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-2xl border border-border bg-muted/20 px-4 py-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Reason for escalation</p>
                    <p className="mt-2 text-sm text-foreground">
                      {claim.exceptionSummary?.reason || "Critical claim facts are still missing or unverified."}
                    </p>
                  </div>
                  <div className="space-y-3">
                    {claim.followupTasks.map((task) => (
                      <div key={task.id} className="rounded-2xl border border-border bg-card px-4 py-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-medium text-foreground">{task.title}</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {task.owner} • {task.channel} • {task.dueLabel}
                            </p>
                            {task.notes && <p className="mt-2 text-sm text-muted-foreground">{task.notes}</p>}
                          </div>
                          <Badge variant="outline" className={cn("text-[10px]", getFollowupStatusColor(task.status))}>
                            {getFollowupStatusLabel(task.status)}
                          </Badge>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleTaskStatus(task.id, "in_progress")}
                            disabled={task.status === "in_progress" || task.status === "completed"}
                          >
                            Start task
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleTaskStatus(task.id, "completed")}
                            disabled={task.status === "completed"}
                          >
                            Mark completed
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Export Options</CardTitle>
                    <CardDescription>Generate the approved output format you want to show in the demo.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                      {([
                        { type: "pdf_brief", label: "PDF Brief", helper: "Formatted claim brief document", icon: FileText },
                        { type: "claim_note", label: "Claim Note", helper: "Copy-ready note for the claim system", icon: Edit3 },
                        { type: "structured_data", label: "Structured Data", helper: "JSON/CSV output for downstream use", icon: Download },
                      ] as const).map((option) => {
                        const Icon = option.icon;
                        return (
                          <button
                            key={option.type}
                            disabled={!hasApproval}
                            onClick={() => handleExport(option.type)}
                            className={cn(
                              "rounded-2xl border p-4 text-left transition-colors",
                              hasApproval
                                ? "border-border bg-card hover:bg-accent/50"
                                : "cursor-not-allowed border-border/50 bg-muted/30 opacity-60",
                            )}
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10">
                                <Icon className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <h4 className="text-sm font-medium text-foreground">{option.label}</h4>
                                <p className="mt-0.5 text-xs text-muted-foreground">{option.helper}</p>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Generated outputs</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {claim.exportArtifacts.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">
                        No exports generated yet. Use one of the export actions above to create a demo artifact.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {claim.exportArtifacts.map((artifact) => (
                          <div key={artifact.id} className="rounded-2xl border border-border bg-card px-4 py-4">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-medium text-foreground">{artifact.label}</p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                  Generated by {artifact.exportedBy} on {formatTimestamp(artifact.exportedAt)}
                                </p>
                              </div>
                              <Badge variant="outline" className="border-success/20 bg-success/10 text-success">
                                Ready
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-base">Activity Timeline</CardTitle>
                </div>
                <CardDescription>{claim.auditLog.length} events recorded for this claim</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {Object.entries(groupedLog).map(([date, entries]) => (
                    <div key={date}>
                      <h4 className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">{date}</h4>
                      <div className="space-y-3">
                        {entries.map((entry) => (
                          <div key={entry.id} className="flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-4">
                            <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", getAuditColor(entry.category))}>
                              {getAuditIcon(entry.category)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-medium text-foreground">{entry.action}</p>
                                <Badge variant="secondary" className="text-[10px] capitalize">
                                  {entry.category}
                                </Badge>
                              </div>
                              <p className="mt-1 text-xs text-muted-foreground">{entry.details}</p>
                              <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                                <User className="h-3 w-3" />
                                <span>{entry.actor}</span>
                                <span>•</span>
                                <Clock className="h-3 w-3" />
                                <span>{formatTimestamp(entry.timestamp)}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="hidden w-72 overflow-auto border-l border-border bg-muted/30 p-4 xl:block">
          <h3 className="mb-4 text-sm font-medium text-foreground">Audit Metadata</h3>
          <div className="space-y-4">
            <Card>
              <CardContent className="pt-4">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Claim Number</p>
                    <p className="text-sm font-mono font-medium text-foreground">{claim.claimNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Assigned To</p>
                    <p className="text-sm font-medium text-foreground">{claim.assignedTo}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Outcome</p>
                    <Badge variant="outline" className={cn("mt-1 text-xs", getOutcomeColor(claim.outcome))}>
                      {getOutcomeLabel(claim.outcome)}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Trust Signals</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-success" />
                    <span className="text-foreground">Access and actions logged</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-success" />
                    <span className="text-foreground">Human reviewer attributed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-primary" />
                    <span className="text-foreground">AI never auto-decides the claim</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
