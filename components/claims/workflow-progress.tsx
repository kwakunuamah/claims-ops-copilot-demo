"use client";

import { cn } from "@/lib/utils";
import { useClaimsStore, type WorkflowStep } from "@/lib/claims-store";
import {
  getNextBestAction,
  getOpenFollowupTasks,
  getOpenIssues,
  getOutcomeColor,
  getOutcomeLabel,
  getReadinessColor,
  getReadinessLabel,
} from "@/lib/claims-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  FileText,
  History,
  Lock,
  ScanSearch,
  ShieldCheck,
  Upload,
} from "lucide-react";

const WORKFLOW_STEPS: {
  step: WorkflowStep;
  label: string;
  icon: React.ElementType;
  description: string;
}[] = [
  { step: "intake", label: "1. Intake", icon: Upload, description: "Documents arrive" },
  { step: "extraction", label: "2. Extract", icon: FileText, description: "AI extracts fields" },
  { step: "issues", label: "3. Issues", icon: AlertTriangle, description: "Flag blockers" },
  { step: "brief", label: "4. Brief", icon: FileText, description: "Generate brief" },
  { step: "review", label: "5. Review", icon: CheckCircle2, description: "Human approval" },
  { step: "audit", label: "6. Audit", icon: History, description: "Handoff + proof" },
];

const caseTypeLabels = {
  straightforward: "Straightforward",
  ambiguous: "Ambiguous",
  failure: "Failure Mode",
};

const trustPills = [
  { label: "Staged demo data", icon: ShieldCheck },
  { label: "AI-assisted, human-approved", icon: CheckCircle2 },
  { label: "Source-linked", icon: ScanSearch },
  { label: "No automated claim decision", icon: Lock },
];

export function WorkflowProgress() {
  const { currentStep, setCurrentStep, getCurrentCase } = useClaimsStore();
  const currentCase = getCurrentCase();

  if (!currentCase) {
    return null;
  }

  const currentStepIndex = WORKFLOW_STEPS.findIndex((item) => item.step === currentStep);
  const openIssues = getOpenIssues(currentCase);
  const openTasks = getOpenFollowupTasks(currentCase);
  const nextBestAction = getNextBestAction(currentCase, currentStep);

  const getStepStatus = (index: number): "completed" | "current" | "upcoming" => {
    if (index < currentStepIndex) return "completed";
    if (index === currentStepIndex) return "current";
    return "upcoming";
  };

  const goToNextStep = () => {
    if (currentStepIndex < WORKFLOW_STEPS.length - 1) {
      setCurrentStep(WORKFLOW_STEPS[currentStepIndex + 1].step);
    }
  };

  const goToPrevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStep(WORKFLOW_STEPS[currentStepIndex - 1].step);
    }
  };

  return (
    <div className="border-b border-border bg-card/95 px-6 py-4 backdrop-blur">
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Active claim
              </span>
              <Badge variant="outline" className="border-primary/20 bg-primary/10 text-primary">
                {currentCase.claimNumber}
              </Badge>
              <Badge variant="outline" className={cn("text-xs", getReadinessColor(currentCase.readiness))}>
                {getReadinessLabel(currentCase.readiness)}
              </Badge>
              <Badge variant="outline" className={cn("text-xs", getOutcomeColor(currentCase.outcome))}>
                {getOutcomeLabel(currentCase.outcome)}
              </Badge>
              <Badge
                variant="outline"
                className={cn(
                  "text-xs",
                  currentCase.caseType === "straightforward" && "border-success/20 bg-success/10 text-success",
                  currentCase.caseType === "ambiguous" && "border-warning/20 bg-warning/10 text-warning-foreground",
                  currentCase.caseType === "failure" && "border-destructive/20 bg-destructive/10 text-destructive",
                )}
              >
                {caseTypeLabels[currentCase.caseType]}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{currentCase.worker.name}</span>
              <span>{currentCase.employer.name}</span>
              <span>{currentCase.jurisdiction}</span>
              <span>{currentCase.documents.length} source docs</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {trustPills.map(({ label, icon: Icon }) => (
                <div
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground shadow-sm"
                >
                  <Icon className="h-3.5 w-3.5 text-primary" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={goToPrevStep} disabled={currentStepIndex === 0}>
              Previous
            </Button>
            <Button
              size="sm"
              onClick={goToNextStep}
              disabled={currentStepIndex === WORKFLOW_STEPS.length - 1}
              className="gap-1.5"
            >
              Next Step
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
          <div
            className={cn(
              "rounded-2xl border px-4 py-4 shadow-sm",
              nextBestAction.tone === "ready" && "border-success/20 bg-success/5",
              nextBestAction.tone === "warning" && "border-warning/20 bg-warning/5",
              nextBestAction.tone === "critical" && "border-destructive/20 bg-destructive/5",
            )}
          >
            <div className="flex items-start gap-3">
              <div
                className={cn(
                  "mt-0.5 flex h-9 w-9 items-center justify-center rounded-2xl",
                  nextBestAction.tone === "ready" && "bg-success/15 text-success",
                  nextBestAction.tone === "warning" && "bg-warning/15 text-warning-foreground",
                  nextBestAction.tone === "critical" && "bg-destructive/15 text-destructive",
                )}
              >
                {nextBestAction.tone === "ready" ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Next best action
                </p>
                <p className="text-sm font-semibold text-foreground">{nextBestAction.title}</p>
                <p className="text-sm leading-relaxed text-muted-foreground">{nextBestAction.detail}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            <div className="rounded-2xl border border-border bg-background px-4 py-3 shadow-sm">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Open issues
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">{openIssues.length}</p>
              <p className="text-xs text-muted-foreground">Blocking facts still under review</p>
            </div>
            <div className="rounded-2xl border border-border bg-background px-4 py-3 shadow-sm">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Follow-up tasks
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">{openTasks.length}</p>
              <p className="text-xs text-muted-foreground">Manual work currently in flight</p>
            </div>
            <div className="rounded-2xl border border-border bg-background px-4 py-3 shadow-sm">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Exports
              </p>
              <p className="mt-2 text-2xl font-semibold text-foreground">
                {currentCase.exportArtifacts.length}
              </p>
              <p className="text-xs text-muted-foreground">Approved outputs already generated</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {WORKFLOW_STEPS.map((item, index) => {
            const status = getStepStatus(index);
            const Icon = item.icon;

            return (
              <div key={item.step} className="flex min-w-0 flex-1 items-center">
                <button
                  onClick={() => setCurrentStep(item.step)}
                  className={cn(
                    "flex min-w-[150px] flex-1 items-center gap-3 rounded-2xl px-3 py-3 text-left transition-all",
                    status === "current" && "bg-primary text-primary-foreground shadow-sm",
                    status === "completed" && "bg-success/10 text-success hover:bg-success/15",
                    status === "upcoming" && "bg-muted/70 text-muted-foreground hover:bg-accent",
                  )}
                >
                  <div
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full shrink-0",
                      status === "current" && "bg-primary-foreground/20",
                      status === "completed" && "bg-success/15",
                      status === "upcoming" && "bg-background",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold uppercase tracking-[0.14em]">
                      {item.label}
                    </div>
                    <div
                      className={cn(
                        "truncate text-xs",
                        status === "current" && "text-primary-foreground/80",
                        status === "completed" && "text-success",
                        status === "upcoming" && "text-muted-foreground/80",
                      )}
                    >
                      {item.description}
                    </div>
                  </div>
                </button>
                {index < WORKFLOW_STEPS.length - 1 && (
                  <ChevronRight
                    className={cn(
                      "mx-1 h-4 w-4 shrink-0",
                      index < currentStepIndex ? "text-success" : "text-muted-foreground/30",
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
