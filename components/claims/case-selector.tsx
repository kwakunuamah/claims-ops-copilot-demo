"use client";

import { cn } from "@/lib/utils";
import { useClaimsStore } from "@/lib/claims-store";
import { 
  getReadinessLabel, 
  getReadinessColor, 
  formatDate,
  type ClaimCase 
} from "@/lib/claims-data";
import { Badge } from "@/components/ui/badge";
import { 
  FileCheck, 
  AlertTriangle, 
  XCircle,
  ChevronRight,
  TestTube2
} from "lucide-react";

function getCaseIcon(caseType: ClaimCase['caseType']) {
  switch (caseType) {
    case 'straightforward':
      return <FileCheck className="w-4 h-4 text-green-600" />;
    case 'ambiguous':
      return <AlertTriangle className="w-4 h-4 text-amber-600" />;
    case 'failure':
      return <XCircle className="w-4 h-4 text-red-600" />;
  }
}

function getCaseTypeLabel(caseType: ClaimCase['caseType']) {
  switch (caseType) {
    case 'straightforward':
      return 'Straightforward';
    case 'ambiguous':
      return 'Ambiguous';
    case 'failure':
      return 'Failure Mode';
  }
}

function getCaseTypeDescription(caseType: ClaimCase['caseType']) {
  switch (caseType) {
    case 'straightforward':
      return 'Clean packet, consistent data, high confidence extraction';
    case 'ambiguous':
      return 'Date mismatch, body part discrepancy, unclear work status';
    case 'failure':
      return 'Illegible docs, missing statement, multiple unverified fields';
  }
}

export function CaseSelector() {
  const { cases, currentCaseId, setCurrentCase, setCurrentStep } = useClaimsStore();
  
  const handleCaseSelect = (caseId: string) => {
    setCurrentCase(caseId);
    setCurrentStep('intake');
  };
  
  return (
    <div className="w-80 border-r border-border bg-card h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2 mb-1">
          <TestTube2 className="w-4 h-4 text-primary" />
          <h2 className="font-semibold text-sm text-foreground">Test Cases</h2>
        </div>
        <p className="text-xs text-muted-foreground">
          3 sample claims demonstrating the end-to-end workflow
        </p>
      </div>
      
      {/* Case List */}
      <div className="flex-1 overflow-auto p-2 space-y-2">
        {cases.map((claim, index) => {
          const isActive = claim.id === currentCaseId;
          
          return (
            <button
              key={claim.id}
              onClick={() => handleCaseSelect(claim.id)}
              className={cn(
                "w-full text-left p-3 rounded-lg transition-all border",
                "hover:shadow-sm",
                isActive 
                  ? "bg-primary/5 border-primary shadow-sm" 
                  : "bg-card border-border hover:border-primary/30"
              )}
            >
              {/* Case Header */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  {getCaseIcon(claim.caseType)}
                  <div>
                    <span className="font-medium text-xs text-foreground">
                      Test Case {index + 1}
                    </span>
                    <span className={cn(
                      "ml-2 text-[10px] px-1.5 py-0.5 rounded font-medium",
                      claim.caseType === 'straightforward' && "bg-green-100 text-green-700",
                      claim.caseType === 'ambiguous' && "bg-amber-100 text-amber-700",
                      claim.caseType === 'failure' && "bg-red-100 text-red-700"
                    )}>
                      {getCaseTypeLabel(claim.caseType)}
                    </span>
                  </div>
                </div>
                {isActive && <ChevronRight className="w-4 h-4 text-primary shrink-0" />}
              </div>
              
              {/* Case Description */}
              <p className="text-[11px] text-muted-foreground mb-3 leading-relaxed">
                {getCaseTypeDescription(claim.caseType)}
              </p>
              
              {/* Case Details */}
              <div className="space-y-1.5 pt-2 border-t border-border/50">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">Claim</span>
                  <span className="font-mono text-[11px] text-foreground">{claim.claimNumber}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">Worker</span>
                  <span className="text-[11px] text-foreground">{claim.worker.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">Documents</span>
                  <span className="text-[11px] text-foreground">{claim.documents.length} files</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">Issues</span>
                  <span className={cn(
                    "text-[11px]",
                    claim.issues.length === 0 ? "text-green-600" : 
                    claim.issues.length <= 2 ? "text-amber-600" : "text-red-600"
                  )}>
                    {claim.issues.length === 0 ? "None" : `${claim.issues.length} detected`}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">Follow-up</span>
                  <span className="text-[11px] text-foreground">
                    {claim.followupTasks.filter((task) => task.status !== 'completed').length} open
                  </span>
                </div>
              </div>
              
              {/* Status Badge */}
              <div className="mt-3 flex items-center justify-between">
                <Badge 
                  variant="outline" 
                  className={cn("text-[10px]", getReadinessColor(claim.readiness))}
                >
                  {getReadinessLabel(claim.readiness)}
                </Badge>
                <span className="text-[10px] text-muted-foreground">
                  {formatDate(claim.receivedAt)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
      
      {/* Footer */}
      <div className="p-3 border-t border-border bg-muted/30">
        <p className="text-[10px] text-muted-foreground text-center leading-relaxed">
          Start each case from intake, then use the case-aware CTAs to show how the workflow adapts to clean, ambiguous, and failed packets.
        </p>
      </div>
    </div>
  );
}
