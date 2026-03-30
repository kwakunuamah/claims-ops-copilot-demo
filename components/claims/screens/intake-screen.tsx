"use client";

import { useState, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";
import { 
  type ClaimCase, 
  type UploadedDocument,
  getDocumentTypeLabel,
  getProcessingStateLabel,
  getConfidenceColor,
  formatTimestamp 
} from "@/lib/claims-data";
import { useClaimsStore } from "@/lib/claims-store";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  Upload, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle,
  Clock,
  ArrowRight,
  Building2,
  User,
  Calendar,
  MapPin,
  Loader2,
  Files,
  Sparkles
} from "lucide-react";

type IntakePhase = 'upload' | 'processing' | 'complete';

interface ProcessingDoc {
  id: string;
  fileName: string;
  status: 'queued' | 'processing' | 'complete';
  progress: number;
}

function getProcessingIcon(state: UploadedDocument['processingState']) {
  switch (state) {
    case 'completed':
      return <CheckCircle2 className="w-4 h-4 text-success" />;
    case 'processing':
      return <Loader2 className="w-4 h-4 text-primary animate-spin" />;
    case 'needs_review':
      return <AlertTriangle className="w-4 h-4 text-warning-foreground" />;
    case 'failed':
      return <XCircle className="w-4 h-4 text-destructive" />;
    default:
      return <Clock className="w-4 h-4 text-muted-foreground" />;
  }
}

interface IntakeScreenProps {
  claim: ClaimCase;
}

export function IntakeScreen({ claim }: IntakeScreenProps) {
  const { setCurrentStep, addFollowupTask } = useClaimsStore();
  const [phase, setPhase] = useState<IntakePhase>('upload');
  const [isDragOver, setIsDragOver] = useState(false);
  const [processingDocs, setProcessingDocs] = useState<ProcessingDoc[]>([]);
  const [overallProgress, setOverallProgress] = useState(0);
  
  const completedDocs = claim.documents.filter(d => d.processingState === 'completed').length;
  const totalDocs = claim.documents.length;
  const sourceChannels = [...new Set(claim.documents.map((document) => document.sourceChannel))];
  const interventionDocs = claim.documents.filter(
    (document) => document.processingState === 'needs_review' || document.processingState === 'failed',
  );
  const hasIssues = interventionDocs.length > 0;
  const allComplete = completedDocs === totalDocs && !hasIssues;

  useEffect(() => {
    setPhase('upload');
    setIsDragOver(false);
    setProcessingDocs([]);
    setOverallProgress(0);
  }, [claim.id]);

  const getRecoveryTaskTitle = (document: UploadedDocument) =>
    `Recover ${getDocumentTypeLabel(document.documentType)} from ${document.sourceChannel}`;

  const handleCreateRecoveryTask = (document: UploadedDocument) => {
    const taskTitle = getRecoveryTaskTitle(document);
    const taskExists = claim.followupTasks.some((task) => task.title === taskTitle);

    addFollowupTask(
      {
        title: taskTitle,
        owner: claim.assignedTo,
        dueLabel: document.processingState === 'failed' ? 'Immediately' : 'Before review',
        channel: document.sourceChannel,
        status: 'open',
        notes: document.errorMessage || 'Document needs a cleaner copy before the packet is decision-ready.',
      },
      'System',
      `${taskTitle} created from intake quality review.`,
    );

    toast({
      title: taskExists ? 'Recovery task already queued' : 'Recovery task created',
      description: taskExists
        ? 'The document already has an open retrieval task in the follow-up queue.'
        : 'A follow-up task was added so the team can recover this document before final review.',
    });
  };

  // Simulate processing animation
  const startProcessing = useCallback(() => {
    const docs: ProcessingDoc[] = claim.documents.map(d => ({
      id: d.id,
      fileName: d.fileName,
      status: 'queued' as const,
      progress: 0
    }));
    setProcessingDocs(docs);
    setPhase('processing');

    // Simulate sequential processing with animation
    let currentDoc = 0;
    const processNext = () => {
      if (currentDoc >= docs.length) {
        setTimeout(() => setPhase('complete'), 500);
        return;
      }

      // Start processing current doc
      setProcessingDocs(prev => prev.map((d, i) => 
        i === currentDoc ? { ...d, status: 'processing' as const } : d
      ));

      // Animate progress
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress += Math.random() * 15 + 5;
        if (progress >= 100) {
          progress = 100;
          clearInterval(progressInterval);
          
          setProcessingDocs(prev => prev.map((d, i) => 
            i === currentDoc ? { ...d, status: 'complete' as const, progress: 100 } : d
          ));
          
          setOverallProgress(((currentDoc + 1) / docs.length) * 100);
          currentDoc++;
          setTimeout(processNext, 300);
        } else {
          setProcessingDocs(prev => prev.map((d, i) => 
            i === currentDoc ? { ...d, progress } : d
          ));
        }
      }, 100);
    };

    setTimeout(processNext, 500);
  }, [claim.documents]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    startProcessing();
  }, [startProcessing]);

  const handleUploadClick = useCallback(() => {
    startProcessing();
  }, [startProcessing]);

  // Upload Phase - Drag and drop
  if (phase === 'upload') {
    return (
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Page Header */}
          <div>
            <h1 className="text-xl font-semibold text-foreground">New First-Touch Claim Intake</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Upload claim packet to begin AI-powered extraction
            </p>
          </div>

          {/* Main Upload Area */}
          <Card 
            className={cn(
              "border-2 border-dashed transition-all duration-200 cursor-pointer",
              isDragOver 
                ? "border-primary bg-primary/5 scale-[1.01]" 
                : "border-border hover:border-primary/50 hover:bg-muted/30"
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleUploadClick}
          >
            <CardContent className="py-16">
              <div className="flex flex-col items-center justify-center text-center">
                <div className={cn(
                  "w-20 h-20 rounded-2xl flex items-center justify-center mb-6 transition-all duration-200",
                  isDragOver ? "bg-primary/20" : "bg-muted"
                )}>
                  {isDragOver ? (
                    <Files className="w-10 h-10 text-primary" />
                  ) : (
                    <Upload className="w-10 h-10 text-muted-foreground" />
                  )}
                </div>
                
                <h2 className="text-lg font-semibold text-foreground mb-2">
                  {isDragOver ? "Drop files to upload" : "Upload Claim Packet"}
                </h2>
                <p className="text-sm text-muted-foreground mb-6 max-w-md">
                  Drag and drop your claim documents here, or click to browse.
                  Supports PDF, TIFF, DOC, and common image formats.
                </p>
                
                <Button variant={isDragOver ? "default" : "outline"} size="lg" className="gap-2">
                  <Upload className="w-4 h-4" />
                  Select Files
                </Button>

                <div className="mt-8 flex items-center gap-6 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                    Auto-classification
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                    OCR extraction
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                    Conflict detection
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sample Files Hint */}
          <Card className="bg-muted/30">
            <CardContent className="py-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">Demo Mode</p>
                  <p className="text-xs text-muted-foreground">
                    Click anywhere in the upload area to simulate processing this claim&apos;s {claim.documents.length} documents
                  </p>
                </div>
                <Badge variant="secondary" className="flex-shrink-0">
                  {claim.caseType === 'straightforward' ? 'Clean Case' : 
                   claim.caseType === 'ambiguous' ? 'With Issues' : 'Failure Mode'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Incoming source mix
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {sourceChannels.map((channel) => (
                      <Badge key={channel} variant="outline" className="bg-background">
                        {channel}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Packet contents
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {claim.documents.map((document) => (
                      <Badge key={document.id} variant="secondary">
                        {getDocumentTypeLabel(document.documentType)}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Processing Phase - Animated progress
  if (phase === 'processing') {
    return (
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Page Header */}
          <div>
            <h1 className="text-xl font-semibold text-foreground">Processing Claim Packet</h1>
            <p className="text-sm text-muted-foreground mt-1">
              AI is analyzing and extracting data from your documents
            </p>
          </div>

          {/* Overall Progress */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-primary animate-spin" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-foreground">Extracting claim data...</h3>
                    <span className="text-sm font-medium text-primary">{Math.round(overallProgress)}%</span>
                  </div>
                  <Progress value={overallProgress} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Document Processing List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Document Processing</CardTitle>
              <CardDescription>
                {processingDocs.filter(d => d.status === 'complete').length} of {processingDocs.length} documents processed
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {processingDocs.map((doc) => (
                  <div 
                    key={doc.id}
                    className={cn(
                      "flex items-center gap-4 p-3 rounded-lg border transition-all",
                      doc.status === 'processing' ? "border-primary/50 bg-primary/5" :
                      doc.status === 'complete' ? "border-success/30 bg-success/5" :
                      "border-border bg-muted/30"
                    )}
                  >
                    <div className="flex-shrink-0">
                      {doc.status === 'complete' ? (
                        <CheckCircle2 className="w-5 h-5 text-success" />
                      ) : doc.status === 'processing' ? (
                        <Loader2 className="w-5 h-5 text-primary animate-spin" />
                      ) : (
                        <Clock className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{doc.fileName}</p>
                      <p className="text-xs text-muted-foreground">
                        {doc.status === 'complete' ? 'Extraction complete' :
                         doc.status === 'processing' ? 'Running OCR and classification...' :
                         'Queued for processing'}
                      </p>
                    </div>
                    {doc.status === 'processing' && (
                      <div className="w-24">
                        <Progress value={doc.progress} className="h-1.5" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* AI Steps */}
          <Card className="bg-muted/30">
            <CardContent className="py-4">
              <div className="flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <div className="text-xs text-muted-foreground space-y-1">
                  <p>Running document classification and OCR extraction</p>
                  <p>Identifying form fields and structured data</p>
                  <p>Cross-referencing dates, names, and claim details</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Complete Phase - Show results
  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-xl font-semibold text-foreground">Intake Complete</h1>
          <p className="text-sm text-muted-foreground mt-1">
            All documents processed - review results below
          </p>
        </div>
        
        {/* Claim Header Card */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Claim ID</p>
                <p className="font-mono font-medium text-foreground">{claim.claimNumber}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> Jurisdiction
                </p>
                <p className="font-medium text-foreground">{claim.jurisdiction}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                  <Building2 className="w-3 h-3" /> Employer
                </p>
                <p className="font-medium text-foreground">{claim.employer.name}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                  <User className="w-3 h-3" /> Worker
                </p>
                <p className="font-medium text-foreground">{claim.worker.name}</p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-border flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="w-3 h-3" />
              <span suppressHydrationWarning>Received {formatTimestamp(claim.receivedAt)}</span>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="bg-muted/20">
            <CardContent className="pt-5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Source channels
              </p>
              <p className="mt-2 text-lg font-semibold text-foreground">{sourceChannels.length}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {sourceChannels.join(' • ')}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-muted/20">
            <CardContent className="pt-5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Packet quality
              </p>
              <p className="mt-2 text-lg font-semibold text-foreground">
                {completedDocs}/{totalDocs} clean documents
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {interventionDocs.length === 0
                  ? 'No intake intervention required'
                  : `${interventionDocs.length} document${interventionDocs.length === 1 ? '' : 's'} need recovery`}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-muted/20">
            <CardContent className="pt-5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Follow-up queue
              </p>
              <p className="mt-2 text-lg font-semibold text-foreground">{claim.followupTasks.length}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Manual tasks already attached to this claim
              </p>
            </CardContent>
          </Card>
        </div>
        
        {/* Document List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Processed Documents</CardTitle>
                <CardDescription>{totalDocs} documents extracted</CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">{completedDocs}/{totalDocs} successful</p>
                  <Progress value={(completedDocs / totalDocs) * 100} className="w-32 h-1.5 mt-1" />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="border border-border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Document</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Type</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Source</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Status</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {claim.documents.map((doc) => (
                    <tr key={doc.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-foreground truncate max-w-[200px]">
                              {doc.fileName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {doc.pageCount} page{doc.pageCount > 1 ? 's' : ''} • {doc.fileSize}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-foreground">{getDocumentTypeLabel(doc.documentType)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-muted-foreground">{doc.sourceChannel}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {getProcessingIcon(doc.processingState)}
                          <span className="text-sm text-foreground">{getProcessingStateLabel(doc.processingState)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge 
                          variant="outline" 
                          className={cn("text-xs capitalize", getConfidenceColor(doc.confidence))}
                        >
                          {doc.confidence}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        
        {/* Processing Issues */}
        {hasIssues && (
          <Card className="border-warning/50 bg-warning/5">
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-warning-foreground" />
                <CardTitle className="text-base text-warning-foreground">Processing Issues Detected</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {claim.documents
                  .filter(d => d.processingState === 'needs_review' || d.processingState === 'failed')
                  .map((doc) => (
                    <div key={doc.id} className="flex items-start gap-3 p-3 bg-card rounded-lg border border-border">
                      <XCircle className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">{doc.fileName}</p>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          {doc.errorMessage || 'Document requires manual review'}
                        </p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => handleCreateRecoveryTask(doc)}>
                        Create recovery task
                      </Button>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Action Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground">
            {allComplete 
              ? 'All documents processed successfully - ready for extraction review'
              : hasIssues 
                ? 'Some documents have issues but extraction can continue'
                : 'Processing complete'}
          </p>
          <Button 
            onClick={() => setCurrentStep('extraction')}
            className="gap-2"
          >
            View Extracted Data
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
