"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  getFollowupStatusColor,
  getFollowupStatusLabel,
  getOpenIssues,
  getReadinessColor,
  getReadinessLabel,
} from "@/lib/claims-data";
import { useClaimsStore } from "@/lib/claims-store";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Edit3,
  ExternalLink,
  FileText,
  HelpCircle,
  Info,
  MessageSquare,
  ScanSearch,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import type { ClaimCase } from "@/lib/claims-data";

type EditableSection =
  | "claimSnapshot"
  | "incidentSummary"
  | "medicalStatus"
  | "workStatus"
  | "draftRationale";

interface BriefScreenProps {
  claim: ClaimCase;
}

const editableLabels: Record<EditableSection, string> = {
  claimSnapshot: "Claim Snapshot",
  incidentSummary: "Incident Summary",
  medicalStatus: "Medical Status",
  workStatus: "Work Status",
  draftRationale: "Draft Rationale Notes",
};

export function BriefScreen({ claim }: BriefScreenProps) {
  const { setCurrentStep, updateBriefField, logAction } = useClaimsStore();
  const [editingField, setEditingField] = useState<EditableSection | null>(null);
  const [draftValue, setDraftValue] = useState("");

  useEffect(() => {
    setEditingField(null);
    setDraftValue("");
  }, [claim.id]);

  const openIssueCount = getOpenIssues(claim).length;
  const highSeverityCount = getOpenIssues(claim).filter((issue) => issue.severity === "high").length;

  const handleDocumentPreview = (fileName: string) => {
    logAction(
      "Document preview requested",
      "Sarah Chen",
      `Preview requested for ${fileName} from the brief workspace.`,
      "review",
    );
    toast({
      title: "Document viewer stub",
      description:
        "This prototype stops at source excerpts. In the full product, this action would open the full document viewer.",
    });
  };

  const startEditing = (field: EditableSection, value: string) => {
    setEditingField(field);
    setDraftValue(value);
  };

  const saveEdit = () => {
    if (!claim.brief || !editingField) {
      return;
    }

    updateBriefField(editingField, draftValue, "Sarah Chen");
    toast({
      title: `${editableLabels[editingField]} updated`,
      description: "The draft brief was updated and the change was recorded in the audit log.",
    });
    setEditingField(null);
    setDraftValue("");
  };

  const cancelEdit = () => {
    setEditingField(null);
    setDraftValue("");
  };

  if (!claim.brief) {
    return (
      <div className="flex-1 overflow-auto p-6">
        <div className="mx-auto max-w-5xl space-y-6">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Exception Packet</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              The system stopped safely instead of generating an unreliable brief.
            </p>
          </div>

          <Card className="border-destructive/40 bg-destructive/5">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-destructive/10">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-foreground">
                    {claim.exceptionSummary?.headline || "AI halted before brief generation"}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {claim.exceptionSummary?.reason ||
                      "Critical claim facts are still missing, so the system cannot create a defensible first-touch brief."}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <Badge variant="outline" className="border-destructive/20 bg-destructive/10 text-destructive">
                      Manual follow-up required
                    </Badge>
                    <Badge variant="outline" className={cn("text-xs", getReadinessColor(claim.readiness))}>
                      {getReadinessLabel(claim.readiness)}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_320px]">
            <div className="space-y-6">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <ScanSearch className="h-4 w-4 text-muted-foreground" />
                    <CardTitle className="text-base">Why the AI stopped</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-relaxed text-foreground">
                    {claim.exceptionSummary?.recommendedPath ||
                      "Route the claim to manual follow-up, collect the missing packet items, then rerun extraction once the file is complete."}
                  </p>
                  <div className="space-y-2">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Missing or unverified claim essentials
                    </p>
                    <div className="grid gap-2 md:grid-cols-2">
                      {(claim.exceptionSummary?.missingItems || []).map((item) => (
                        <div key={item} className="rounded-xl border border-border bg-muted/20 px-4 py-3 text-sm text-foreground">
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="h-4 w-4 text-muted-foreground" />
                    <CardTitle className="text-base">Manual follow-up plan</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {claim.followupTasks.map((task) => (
                    <div key={task.id} className="rounded-xl border border-border bg-card px-4 py-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-foreground">{task.title}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {task.owner} • {task.channel} • {task.dueLabel}
                          </p>
                          {task.notes && (
                            <p className="mt-2 text-sm text-muted-foreground">{task.notes}</p>
                          )}
                        </div>
                        <Badge variant="outline" className={cn("text-[10px]", getFollowupStatusColor(task.status))}>
                          {getFollowupStatusLabel(task.status)}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Handoff owner</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="rounded-xl border border-border bg-muted/20 px-4 py-3">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Assigned reviewer</p>
                    <p className="mt-1 text-sm font-medium text-foreground">
                      {claim.exceptionSummary?.followupOwner || claim.assignedTo}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/20 px-4 py-3 text-sm text-muted-foreground">
                    This is the safe stop condition. The demo should show that the system refuses to overreach when the packet is incomplete.
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Source documents</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {claim.documents.map((document) => (
                    <button
                      key={document.id}
                      onClick={() => handleDocumentPreview(document.fileName)}
                      className="flex w-full items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-left transition-colors hover:bg-accent/50"
                    >
                      <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="flex-1 truncate text-xs text-foreground">{document.fileName}</span>
                      <ExternalLink className="h-3 w-3 shrink-0 text-muted-foreground" />
                    </button>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-4">
            <p className="text-sm text-muted-foreground">
              Continue into review to approve the manual handoff plan and capture the fallback in the audit trail.
            </p>
            <Button onClick={() => setCurrentStep("review")} className="gap-2">
              Review Manual Handoff
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const brief = claim.brief;

  const renderEditableBlock = (field: EditableSection, value: string) => {
    if (editingField === field) {
      return (
        <div className="space-y-3">
          <Textarea value={draftValue} onChange={(event) => setDraftValue(event.target.value)} className="min-h-[140px]" />
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={saveEdit}>
              Save update
            </Button>
            <Button size="sm" variant="outline" onClick={cancelEdit}>
              Cancel
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <p className={cn("text-sm leading-relaxed", field === "draftRationale" ? "italic text-muted-foreground" : "text-foreground")}>
          {value}
        </p>
        <Button variant="outline" size="sm" className="gap-1.5" onClick={() => startEditing(field, value)}>
          <Edit3 className="h-3.5 w-3.5" />
          Edit {editableLabels[field]}
        </Button>
      </div>
    );
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="flex h-full">
        <div className="flex-1 overflow-auto p-6">
          <div className="mx-auto max-w-3xl space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-xl font-semibold text-foreground">Draft Claim Brief</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  AI-generated summary for adjuster review, with inline edits captured in the audit trail.
                </p>
              </div>
              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => startEditing("claimSnapshot", brief.claimSnapshot)}>
                <Edit3 className="h-3.5 w-3.5" />
                Edit Brief
              </Button>
            </div>

            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Human-edited draft, not an automated decision</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Every summary section is source-linked and can be adjusted before approval.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {openIssueCount > 0 && (
              <Card className={cn(
                "border",
                highSeverityCount > 0 ? "border-destructive/40 bg-destructive/5" : "border-warning/30 bg-warning/5",
              )}>
                <CardContent className="py-4">
                  <div className="flex items-center gap-3">
                    <AlertCircle className={cn("h-5 w-5", highSeverityCount > 0 ? "text-destructive" : "text-warning-foreground")} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {highSeverityCount > 0
                          ? `${highSeverityCount} high-impact issue${highSeverityCount === 1 ? '' : 's'} still affect this draft`
                          : `${openIssueCount} issue${openIssueCount === 1 ? '' : 's'} remain open and should be acknowledged in review`}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setCurrentStep("issues")}>
                      View issues
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-base">Claim Snapshot</CardTitle>
                </div>
              </CardHeader>
              <CardContent>{renderEditableBlock("claimSnapshot", brief.claimSnapshot)}</CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Info className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-base">Incident Summary</CardTitle>
                </div>
              </CardHeader>
              <CardContent>{renderEditableBlock("incidentSummary", brief.incidentSummary)}</CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-base">Evidence Reviewed</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {brief.evidenceReviewed.map((evidence) => (
                    <li key={evidence} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      <span className="text-foreground">{evidence}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-muted-foreground" />
                    <CardTitle className="text-sm">Medical Status</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>{renderEditableBlock("medicalStatus", brief.medicalStatus)}</CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="h-4 w-4 text-muted-foreground" />
                    <CardTitle className="text-sm">Work Status</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>{renderEditableBlock("workStatus", brief.workStatus)}</CardContent>
              </Card>
            </div>

            {brief.openQuestions.length > 0 && (
              <Card className="border-warning/30 bg-warning/5">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-4 w-4 text-warning-foreground" />
                    <CardTitle className="text-base text-warning-foreground">Open Questions</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {brief.openQuestions.map((question, index) => (
                      <li key={question} className="flex items-start gap-2 text-sm">
                        <span className="font-medium text-warning-foreground">{index + 1}.</span>
                        <span className="text-foreground">{question}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            <Card className="bg-muted/30">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-base">Draft Rationale Notes</CardTitle>
                  <Badge variant="outline" className="text-[10px]">AI-assisted</Badge>
                </div>
              </CardHeader>
              <CardContent>{renderEditableBlock("draftRationale", brief.draftRationale)}</CardContent>
            </Card>

            <div className="flex items-center justify-between border-t border-border pt-4">
              <p className="text-sm text-muted-foreground">
                Finalize any edits here, then move to the human review workspace.
              </p>
              <Button onClick={() => setCurrentStep("review")} className="gap-2">
                Proceed to Review
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="hidden w-80 overflow-auto border-l border-border bg-muted/30 p-4 lg:block">
          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Readiness Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={cn("text-xs", getReadinessColor(claim.readiness))}>
                    {getReadinessLabel(claim.readiness)}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {openIssueCount} open issue{openIssueCount === 1 ? "" : "s"}
                  </Badge>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  {claim.jurisdiction} jurisdiction requirements checked against the staged packet.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Source Documents</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {claim.documents.map((document) => (
                  <button
                    key={document.id}
                    onClick={() => handleDocumentPreview(document.fileName)}
                    className="flex w-full items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-left transition-colors hover:bg-accent/50"
                  >
                    <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="flex-1 truncate text-xs text-foreground">{document.fileName}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 text-muted-foreground" />
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
