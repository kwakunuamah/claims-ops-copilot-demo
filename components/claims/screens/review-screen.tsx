"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  getFollowupStatusColor,
  getFollowupStatusLabel,
  getOpenIssues,
  getOutcomeColor,
  getOutcomeLabel,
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
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Send,
  Shield,
  User,
} from "lucide-react";
import type { ClaimCase } from "@/lib/claims-data";

interface ReviewScreenProps {
  claim: ClaimCase;
}

export function ReviewScreen({ claim }: ReviewScreenProps) {
  const {
    setCurrentStep,
    approveReview,
    approveManualHandoff,
    requestFollowup,
    sendBackReview,
    logAction,
  } = useClaimsStore();
  const [reviewNotes, setReviewNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState<"approve" | "followup" | "sendback" | null>(null);

  useEffect(() => {
    setReviewNotes("");
    setIsSubmitting(null);
  }, [claim.id]);

  const openIssues = getOpenIssues(claim);
  const highSeverityCount = openIssues.filter((issue) => issue.severity === "high").length;
  const isManualFlow = !claim.brief || claim.caseType === "failure";
  const lastAction = claim.reviewHistory.at(-1);
  const openTaskCount = claim.followupTasks.filter((task) => task.status !== "completed").length;

  const reviewContext = useMemo(
    () =>
      isManualFlow
        ? {
            title: "Manual Handoff Review",
            subtitle: "Confirm the fallback path, owner, and task queue before the claim leaves the AI path.",
            primaryLabel: "Approve manual handoff",
            secondaryLabel: "Request more follow-up",
            sendBackLabel: "Return to exception packet",
          }
        : {
            title: "Human Review Workspace",
            subtitle: "Review the draft brief, then approve it for export or route it to follow-up.",
            primaryLabel: "Approve brief",
            secondaryLabel: "Request follow-up",
            sendBackLabel: "Send back for edits",
          },
    [isManualFlow],
  );

  const handleDocumentPreview = (fileName: string) => {
    logAction(
      "Document preview requested",
      "Sarah Chen",
      `Preview requested for ${fileName} from the review workspace.`,
      "review",
    );
    toast({
      title: "Document viewer stub",
      description:
        "This prototype uses excerpt-level grounding. Full document viewing is represented as a stub.",
    });
  };

  const handleApprove = () => {
    if (!isManualFlow && highSeverityCount > 0) {
      toast({
        title: "Resolve blockers first",
        description: "High-impact issues still remain open. Either resolve them or route the claim to follow-up.",
      });
      return;
    }

    setIsSubmitting("approve");
    window.setTimeout(() => {
      if (isManualFlow) {
        approveManualHandoff("Sarah Chen", reviewNotes || undefined);
      } else {
        approveReview("Sarah Chen", reviewNotes || undefined);
      }
      toast({
        title: isManualFlow ? "Manual handoff approved" : "Brief approved",
        description: "The review decision was recorded and the claim moved to the audit workspace.",
      });
      setIsSubmitting(null);
    }, 350);
  };

  const handleRequestFollowup = () => {
    const note = reviewNotes.trim() || (isManualFlow
      ? "Continue manual follow-up before rerunning extraction."
      : "Adjuster requested additional follow-up before approval.");

    setIsSubmitting("followup");
    window.setTimeout(() => {
      requestFollowup("Sarah Chen", note);
      toast({
        title: "Follow-up requested",
        description: "The claim was routed to follow-up and the request was captured in the audit trail.",
      });
      setIsSubmitting(null);
    }, 250);
  };

  const handleSendBack = () => {
    setIsSubmitting("sendback");
    window.setTimeout(() => {
      sendBackReview("Sarah Chen", reviewNotes.trim() || undefined);
      toast({
        title: isManualFlow ? "Returned to exception packet" : "Returned to brief editing",
        description: "The claim moved back one step so the packet can be refined before approval.",
      });
      setIsSubmitting(null);
    }, 250);
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="flex h-full">
        <div className="hidden w-80 overflow-auto border-r border-border bg-muted/30 p-4 lg:block">
          <h3 className="mb-3 text-sm font-medium text-foreground">Source Documents</h3>
          <div className="space-y-2">
            {claim.documents.map((document) => (
              <button
                key={document.id}
                onClick={() => handleDocumentPreview(document.fileName)}
                className="flex w-full items-start gap-2 rounded-xl border border-border bg-card px-3 py-3 text-left transition-colors hover:bg-accent/50"
              >
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{document.fileName}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {document.pageCount} page{document.pageCount === 1 ? "" : "s"}
                  </p>
                </div>
                <ExternalLink className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground" />
              </button>
            ))}
          </div>

          {claim.brief && (
            <div className="mt-6">
              <h3 className="mb-3 text-sm font-medium text-foreground">Key Brief Signals</h3>
              <div className="space-y-2">
                {[
                  { label: "Snapshot", value: claim.brief.claimSnapshot },
                  { label: "Incident summary", value: claim.brief.incidentSummary },
                  { label: "Medical status", value: claim.brief.medicalStatus },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-border bg-card px-3 py-3 text-sm">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{item.label}</p>
                    <p className="mt-1 line-clamp-3 text-foreground">{item.value}</p>
                  </div>
                ))}
                <button
                  onClick={() => setCurrentStep("brief")}
                  className="flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  Review the full draft
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-auto p-6">
          <div className="mx-auto max-w-2xl space-y-6">
            <div>
              <h1 className="text-xl font-semibold text-foreground">{reviewContext.title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{reviewContext.subtitle}</p>
            </div>

            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="py-4">
                <div className="flex items-start gap-3">
                  <Shield className="mt-0.5 h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Human review is the release gate</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      The AI can summarize, flag issues, and stage tasks. The adjuster still decides what leaves this workspace.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="bg-muted/20">
                <CardContent className="pt-5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Readiness</p>
                  <Badge variant="outline" className={cn("mt-3 text-xs", getReadinessColor(claim.readiness))}>
                    {getReadinessLabel(claim.readiness)}
                  </Badge>
                </CardContent>
              </Card>
              <Card className="bg-muted/20">
                <CardContent className="pt-5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Outcome state</p>
                  <Badge variant="outline" className={cn("mt-3 text-xs", getOutcomeColor(claim.outcome))}>
                    {getOutcomeLabel(claim.outcome)}
                  </Badge>
                </CardContent>
              </Card>
              <Card className="bg-muted/20">
                <CardContent className="pt-5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Manual tasks</p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">{openTaskCount}</p>
                </CardContent>
              </Card>
            </div>

            {openIssues.length > 0 && (
              <Card className={cn(
                "border",
                highSeverityCount > 0 ? "border-destructive/40 bg-destructive/5" : "border-warning/30 bg-warning/5",
              )}>
                <CardContent className="py-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <AlertCircle className={cn("h-5 w-5", highSeverityCount > 0 ? "text-destructive" : "text-warning-foreground")} />
                      <p className="text-sm text-foreground">
                        {highSeverityCount > 0
                          ? `${highSeverityCount} high-impact blocker${highSeverityCount === 1 ? '' : 's'} still affect approval`
                          : `${openIssues.length} issue${openIssues.length === 1 ? '' : 's'} remain open`}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setCurrentStep("issues")}>
                      Review blockers
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">{isManualFlow ? "Fallback summary" : "Review summary"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isManualFlow ? (
                  <>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Stop condition</p>
                      <p className="mt-1 text-sm text-foreground">
                        {claim.exceptionSummary?.reason || "The packet is incomplete enough that the system should not fabricate a brief."}
                      </p>
                    </div>
                    <div className="border-t border-border pt-4">
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Manual work queued</p>
                      <div className="mt-3 space-y-2">
                        {claim.followupTasks.map((task) => (
                          <div key={task.id} className="flex items-start justify-between gap-3 rounded-xl border border-border bg-muted/20 px-3 py-3">
                            <div>
                              <p className="text-sm font-medium text-foreground">{task.title}</p>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {task.owner} • {task.channel} • {task.dueLabel}
                              </p>
                            </div>
                            <Badge variant="outline" className={cn("text-[10px]", getFollowupStatusColor(task.status))}>
                              {getFollowupStatusLabel(task.status)}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Claim Snapshot</p>
                      <p className="mt-1 text-sm text-foreground">{claim.brief?.claimSnapshot}</p>
                    </div>
                    <div className="border-t border-border pt-4">
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Incident Summary</p>
                      <p className="mt-1 text-sm text-foreground">{claim.brief?.incidentSummary}</p>
                    </div>
                    {claim.brief?.openQuestions.length ? (
                      <div className="border-t border-border pt-4">
                        <p className="text-xs font-medium uppercase tracking-wide text-warning-foreground">
                          Open Questions ({claim.brief.openQuestions.length})
                        </p>
                        <ul className="mt-2 space-y-1.5">
                          {claim.brief.openQuestions.map((question) => (
                            <li key={question} className="text-sm text-foreground">
                              {question}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Reviewer Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder={
                    isManualFlow
                      ? "Add notes on the fallback path, ownership, or what is still missing..."
                      : "Add notes about approval readiness, edits needed, or what should be followed up..."
                  }
                  value={reviewNotes}
                  onChange={(event) => setReviewNotes(event.target.value)}
                  className="min-h-[120px] resize-none"
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User className="h-4 w-4" />
                    <span>Reviewing as Sarah Chen</span>
                    <span className="text-muted-foreground/60">•</span>
                    <Clock className="h-4 w-4" />
                    <span>{new Date().toLocaleTimeString()}</span>
                  </div>
                  {lastAction && (
                    <Badge variant="outline" className="text-xs">
                      Last action: {lastAction.action.replace("_", " ")}
                    </Badge>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-4">
                  <Button onClick={handleApprove} disabled={isSubmitting !== null} className="gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    {isSubmitting === "approve" ? "Saving decision..." : reviewContext.primaryLabel}
                  </Button>
                  <Button variant="outline" onClick={handleRequestFollowup} disabled={isSubmitting !== null} className="gap-2">
                    <ArrowUpRight className="h-4 w-4" />
                    {isSubmitting === "followup" ? "Routing..." : reviewContext.secondaryLabel}
                  </Button>
                  <Button variant="ghost" onClick={handleSendBack} disabled={isSubmitting !== null} className="gap-2">
                    <Send className="h-4 w-4" />
                    {isSubmitting === "sendback" ? "Returning..." : reviewContext.sendBackLabel}
                  </Button>
                </div>

                {!isManualFlow && highSeverityCount > 0 && (
                  <p className="mt-3 text-xs text-destructive">
                    Approval is blocked while {highSeverityCount} high-impact issue{highSeverityCount === 1 ? "" : "s"} remain unresolved.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="hidden w-72 overflow-auto border-l border-border bg-muted/30 p-4 xl:block">
          <Card className="mb-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Reviewer</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                  <User className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Sarah Chen</p>
                  <p className="text-xs text-muted-foreground">Claims Adjuster</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {claim.reviewHistory.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Review History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {claim.reviewHistory.map((review, index) => (
                    <div key={`${review.timestamp}-${index}`} className="flex items-start gap-2">
                      {review.action === "approved" ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 text-success" />
                      ) : review.action === "sent_back" ? (
                        <AlertTriangle className="mt-0.5 h-4 w-4 text-warning-foreground" />
                      ) : (
                        <ArrowUpRight className="mt-0.5 h-4 w-4 text-primary" />
                      )}
                      <div>
                        <p className="text-xs font-medium capitalize text-foreground">
                          {review.action.replace("_", " ")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {review.reviewerName} • {new Date(review.timestamp).toLocaleString()}
                        </p>
                        {review.notes && <p className="mt-1 text-xs italic text-muted-foreground">"{review.notes}"</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
