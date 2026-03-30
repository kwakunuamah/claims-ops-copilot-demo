"use client";

import { cn } from "@/lib/utils";
import { 
  type ClaimCase, 
  type ClaimIssue,
  formatTimestamp 
} from "@/lib/claims-data";
import { useClaimsStore } from "@/lib/claims-store";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  ArrowRight,
  AlertTriangle,
  HelpCircle,
  XCircle,
  CheckCircle2,
  FileText,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  Check,
  X
} from "lucide-react";
import { useState } from "react";

function getIssueTypeConfig(type: ClaimIssue['type']) {
  switch (type) {
    case 'missing':
      return { 
        label: 'Missing Information', 
        icon: <XCircle className="w-4 h-4" />,
        color: 'text-destructive',
        bgColor: 'bg-destructive/10',
        borderColor: 'border-destructive/20'
      };
    case 'conflicting':
      return { 
        label: 'Conflicting Information', 
        icon: <AlertTriangle className="w-4 h-4" />,
        color: 'text-warning-foreground',
        bgColor: 'bg-warning/10',
        borderColor: 'border-warning/20'
      };
    case 'needs_confirmation':
      return { 
        label: 'Needs Confirmation', 
        icon: <HelpCircle className="w-4 h-4" />,
        color: 'text-primary',
        bgColor: 'bg-primary/10',
        borderColor: 'border-primary/20'
      };
  }
}

function getSeverityConfig(severity: ClaimIssue['severity']) {
  switch (severity) {
    case 'high':
      return { label: 'High Impact', color: 'bg-destructive/10 text-destructive border-destructive/20' };
    case 'medium':
      return { label: 'Medium Impact', color: 'bg-warning/10 text-warning-foreground border-warning/20' };
    case 'low':
      return { label: 'Low Impact', color: 'bg-muted text-muted-foreground border-border' };
  }
}

interface IssueCardProps {
  issue: ClaimIssue;
  onResolve: () => void;
  onDismiss: () => void;
  onRequestFollowup: () => void;
}

function IssueCard({ issue, onResolve, onDismiss, onRequestFollowup }: IssueCardProps) {
  const [isExpanded, setIsExpanded] = useState(issue.status === 'open');
  const { openCitation } = useClaimsStore();
  
  const typeConfig = getIssueTypeConfig(issue.type);
  const severityConfig = getSeverityConfig(issue.severity);
  const isResolved = issue.status === 'resolved' || issue.status === 'dismissed';
  
  return (
    <div className={cn(
      "border rounded-lg transition-all",
      isResolved ? "border-border bg-muted/30 opacity-60" : typeConfig.borderColor,
      !isResolved && typeConfig.bgColor
    )}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-start justify-between text-left"
      >
        <div className="flex items-start gap-3">
          <span className={cn("mt-0.5", isResolved ? "text-muted-foreground" : typeConfig.color)}>
            {isResolved ? <CheckCircle2 className="w-4 h-4 text-success" /> : typeConfig.icon}
          </span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className={cn("font-medium text-sm", isResolved && "line-through text-muted-foreground")}>
                {issue.title}
              </h4>
              <Badge variant="outline" className={cn("text-[10px]", severityConfig.color)}>
                {severityConfig.label}
              </Badge>
              {issue.field && (
                <Badge variant="outline" className="text-[10px]">
                  {issue.field}
                </Badge>
              )}
            </div>
            {isResolved && issue.resolvedBy && (
              <p className="text-xs text-muted-foreground mt-1">
                <span suppressHydrationWarning>Resolved by {issue.resolvedBy} • {formatTimestamp(issue.resolvedAt!)}</span>
              </p>
            )}
          </div>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        )}
      </button>
      
      {isExpanded && (
        <div className="px-4 pb-4 space-y-4">
          <div className="ml-7">
            <p className="text-sm text-muted-foreground">{issue.description}</p>
          </div>
          
          {issue.sources.length > 0 && (
            <div className="ml-7 space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Evidence
              </p>
              {issue.sources.map((source, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    openCitation(source);
                  }}
                  className="w-full text-left p-3 rounded border border-border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start gap-2">
                    <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">
                        {source.documentName}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">Page {source.pageNumber}</p>
                      <p className="text-sm text-foreground mt-2 italic bg-muted/50 p-2 rounded">
                        &quot;{source.excerpt}&quot;
                      </p>
                    </div>
                    <ExternalLink className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          )}
          
          <div className="ml-7 p-3 rounded bg-card border border-border">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
              Suggested Next Step
            </p>
            <p className="text-sm text-foreground">{issue.suggestedAction}</p>
          </div>
          
          {!isResolved && (
            <div className="ml-7 flex items-center gap-2">
              <Button size="sm" onClick={onResolve} className="gap-1">
                <Check className="w-3 h-3" />
                Mark Resolved
              </Button>
              <Button size="sm" variant="outline" onClick={onDismiss} className="gap-1">
                <X className="w-3 h-3" />
                Dismiss
              </Button>
              <Button size="sm" variant="ghost" className="gap-1" onClick={onRequestFollowup}>
                <ArrowUpRight className="w-3 h-3" />
                Request Follow-up
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface IssuesScreenProps {
  claim: ClaimCase;
}

export function IssuesScreen({ claim }: IssuesScreenProps) {
  const { setCurrentStep, resolveIssue, dismissIssue, requestIssueFollowup } = useClaimsStore();
  
  const openIssues = claim.issues.filter(i => i.status === 'open');
  const resolvedIssues = claim.issues.filter(i => i.status !== 'open');
  
  const missingIssues = openIssues.filter(i => i.type === 'missing');
  const conflictingIssues = openIssues.filter(i => i.type === 'conflicting');
  const confirmationIssues = openIssues.filter(i => i.type === 'needs_confirmation');
  
  const highSeverityCount = openIssues.filter(i => i.severity === 'high').length;
  const openTaskCount = claim.followupTasks.filter((task) => task.status !== 'completed').length;

  const handleRequestFollowup = (issue: ClaimIssue) => {
    requestIssueFollowup(issue.id, 'Sarah Chen', issue.suggestedAction);
    toast({
      title: 'Issue routed to follow-up',
      description: 'A manual follow-up task was added and the issue was moved out of the blocking queue.',
    });
  };
  
  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Open Issues Before Action</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Review and resolve issues to proceed with the claim brief
            </p>
          </div>
          {openIssues.length > 0 && (
            <div className="flex items-center gap-4">
              {highSeverityCount > 0 && (
                <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">
                  {highSeverityCount} high impact
                </Badge>
              )}
              <Badge variant="outline" className="bg-warning/10 text-warning-foreground border-warning/20">
                {openIssues.length} open issue{openIssues.length !== 1 ? 's' : ''}
              </Badge>
            </div>
          )}
        </div>
        
        {/* No Issues State */}
        {openIssues.length === 0 && resolvedIssues.length === 0 && (
          <Card className="bg-success/5 border-success/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-success" />
                <div>
                  <h3 className="font-medium text-foreground">No Issues Detected</h3>
                  <p className="text-sm text-muted-foreground">
                    All extracted information appears consistent across source documents.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* All Resolved State */}
        {openIssues.length === 0 && resolvedIssues.length > 0 && (
          <Card className="bg-success/5 border-success/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-success" />
                <div>
                  <h3 className="font-medium text-foreground">All Issues Resolved</h3>
                  <p className="text-sm text-muted-foreground">
                    {resolvedIssues.length} issue{resolvedIssues.length !== 1 ? 's were' : ' was'} addressed. Ready to proceed.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className={cn(
          "border",
          highSeverityCount > 0 ? "border-destructive/20 bg-destructive/5" : "border-primary/20 bg-primary/5",
        )}>
          <CardContent className="pt-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Recommended move
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {highSeverityCount > 0
                    ? 'Resolve or route the high-impact blockers before adjuster approval.'
                    : openIssues.length > 0
                      ? 'Triage the remaining issues and decide what must be followed up.'
                      : 'The blocker queue is clear. Move into the draft brief.'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {highSeverityCount > 0
                    ? `${highSeverityCount} high-impact issues are still active. Use follow-up routing if you need to keep the packet moving safely.`
                    : `${openTaskCount} follow-up task${openTaskCount === 1 ? '' : 's'} already exist for this claim.`}
                </p>
              </div>
              <div className="grid min-w-[220px] grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-background px-3 py-3">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Open blockers</p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">{openIssues.length}</p>
                </div>
                <div className="rounded-xl border border-border bg-background px-3 py-3">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Follow-up queue</p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">{openTaskCount}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Conflicting Issues */}
        {conflictingIssues.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-warning-foreground" />
              <h2 className="font-medium text-foreground">Conflicting Information</h2>
              <Badge variant="secondary" className="text-xs">{conflictingIssues.length}</Badge>
            </div>
            {conflictingIssues.map((issue) => (
              <IssueCard 
                key={issue.id} 
                issue={issue}
                onResolve={() => resolveIssue(issue.id, 'Sarah Chen')}
                onDismiss={() => dismissIssue(issue.id, 'Sarah Chen')}
                onRequestFollowup={() => handleRequestFollowup(issue)}
              />
            ))}
          </div>
        )}
        
        {/* Missing Issues */}
        {missingIssues.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <XCircle className="w-4 h-4 text-destructive" />
              <h2 className="font-medium text-foreground">Missing Information</h2>
              <Badge variant="secondary" className="text-xs">{missingIssues.length}</Badge>
            </div>
            {missingIssues.map((issue) => (
              <IssueCard 
                key={issue.id} 
                issue={issue}
                onResolve={() => resolveIssue(issue.id, 'Sarah Chen')}
                onDismiss={() => dismissIssue(issue.id, 'Sarah Chen')}
                onRequestFollowup={() => handleRequestFollowup(issue)}
              />
            ))}
          </div>
        )}
        
        {/* Confirmation Issues */}
        {confirmationIssues.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-primary" />
              <h2 className="font-medium text-foreground">Needs Confirmation</h2>
              <Badge variant="secondary" className="text-xs">{confirmationIssues.length}</Badge>
            </div>
            {confirmationIssues.map((issue) => (
              <IssueCard 
                key={issue.id} 
                issue={issue}
                onResolve={() => resolveIssue(issue.id, 'Sarah Chen')}
                onDismiss={() => dismissIssue(issue.id, 'Sarah Chen')}
                onRequestFollowup={() => handleRequestFollowup(issue)}
              />
            ))}
          </div>
        )}
        
        {/* Resolved Issues */}
        {resolvedIssues.length > 0 && openIssues.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success" />
              <h2 className="font-medium text-muted-foreground">Resolved</h2>
              <Badge variant="secondary" className="text-xs">{resolvedIssues.length}</Badge>
            </div>
            {resolvedIssues.map((issue) => (
              <IssueCard 
                key={issue.id} 
                issue={issue}
                onResolve={() => {}}
                onDismiss={() => {}}
                onRequestFollowup={() => {}}
              />
            ))}
          </div>
        )}
        
        {/* Action Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="text-sm">
            {openIssues.length > 0 ? (
              <span className="text-warning-foreground">
                {highSeverityCount > 0 
                  ? `${highSeverityCount} high-impact issue${highSeverityCount !== 1 ? 's' : ''} should be addressed`
                  : `${openIssues.length} issue${openIssues.length !== 1 ? 's' : ''} remain open`}
              </span>
            ) : (
              <span className="text-muted-foreground">Ready to review draft brief</span>
            )}
          </div>
          <Button 
            onClick={() => setCurrentStep('brief')} 
            className="gap-2"
            variant={highSeverityCount > 0 ? "outline" : "default"}
          >
            {claim.caseType === 'failure'
              ? 'View Exception Packet'
              : highSeverityCount > 0
                ? 'Continue to Draft Anyway'
                : 'View Draft Brief'}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
