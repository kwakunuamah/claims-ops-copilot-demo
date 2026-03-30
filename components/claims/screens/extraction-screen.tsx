"use client";

import { cn } from "@/lib/utils";
import { 
  type ClaimCase, 
  type ExtractedField,
  getConfidenceColor,
  formatTimestamp 
} from "@/lib/claims-data";
import { useClaimsStore } from "@/lib/claims-store";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  ArrowRight,
  FileText,
  ExternalLink,
  User,
  Building2,
  Stethoscope,
  Briefcase,
  AlertCircle,
  CheckCircle2
} from "lucide-react";

const CATEGORY_CONFIG: Record<ExtractedField['category'], { label: string; icon: React.ReactNode }> = {
  worker: { label: 'Injured Worker', icon: <User className="w-4 h-4" /> },
  employer: { label: 'Employer', icon: <Building2 className="w-4 h-4" /> },
  injury: { label: 'Injury Details', icon: <AlertCircle className="w-4 h-4" /> },
  medical: { label: 'Medical Information', icon: <Stethoscope className="w-4 h-4" /> },
  employment: { label: 'Employment', icon: <Briefcase className="w-4 h-4" /> },
};

interface ExtractionScreenProps {
  claim: ClaimCase;
}

export function ExtractionScreen({ claim }: ExtractionScreenProps) {
  const { setCurrentStep, openCitation, logAction } = useClaimsStore();
  
  // Group fields by category
  const groupedFields = claim.extractedFields.reduce((acc, field) => {
    if (!acc[field.category]) {
      acc[field.category] = [];
    }
    acc[field.category].push(field);
    return acc;
  }, {} as Record<ExtractedField['category'], ExtractedField[]>);
  
  const lowConfidenceCount = claim.extractedFields.filter(
    f => f.confidence === 'low' || f.confidence === 'unverified'
  ).length;
  
  const highConfidenceCount = claim.extractedFields.filter(
    f => f.confidence === 'high'
  ).length;

  const mediumConfidenceCount = claim.extractedFields.filter(
    f => f.confidence === 'medium',
  ).length;

  const riskyFields = claim.extractedFields.filter(
    (field) => field.confidence === 'low' || field.confidence === 'unverified',
  );

  const handleDocumentPreview = (fileName: string) => {
    logAction(
      'Document preview requested',
      'Sarah Chen',
      `Preview requested for ${fileName} from the extraction workspace.`,
      'review',
    );
    toast({
      title: 'Document viewer stub',
      description:
        'Use any “View source” action to inspect the grounded excerpt. Full-document preview is represented as a stub in this prototype.',
    });
  };
  
  return (
    <div className="flex-1 overflow-auto">
      <div className="flex h-full">
        {/* Main Content */}
        <div className="flex-1 p-6 overflow-auto">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Page Header */}
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-xl font-semibold text-foreground">Structured Claim Overview</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Extracted facts from {claim.documents.length} source documents
                </p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-success" />
                  <span className="text-foreground">{highConfidenceCount} verified</span>
                </div>
                {lowConfidenceCount > 0 && (
                  <div className="flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-warning-foreground" />
                    <span className="text-warning-foreground">{lowConfidenceCount} need review</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Extraction Summary */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="bg-muted/20">
                <CardContent className="pt-5">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Verified facts
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">{highConfidenceCount}</p>
                  <p className="text-xs text-muted-foreground">High-confidence fields linked to source evidence</p>
                </CardContent>
              </Card>
              <Card className="bg-muted/20">
                <CardContent className="pt-5">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Review advised
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">{mediumConfidenceCount}</p>
                  <p className="text-xs text-muted-foreground">Usable facts that still need a quick human pass</p>
                </CardContent>
              </Card>
              <Card className={cn(
                "border",
                lowConfidenceCount > 0 ? "border-warning/30 bg-warning/5" : "bg-muted/20",
              )}>
                <CardContent className="pt-5">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Questionable facts
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">{lowConfidenceCount}</p>
                  <p className="text-xs text-muted-foreground">Low-confidence or unverified fields that can change the claim story</p>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-muted/30">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {claim.extractedFields.length} fields extracted from {claim.documents.length} documents
                    </span>
                  </div>
                  <span className="text-muted-foreground">•</span>
                  <span className="text-muted-foreground">
                    <span suppressHydrationWarning>Last updated {formatTimestamp(claim.receivedAt)}</span>
                  </span>
                </div>
              </CardContent>
            </Card>

            {riskyFields.length > 0 && (
              <Card className="border-warning/30 bg-warning/5">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base text-warning-foreground">Questionable facts requiring attention</CardTitle>
                  <CardDescription>
                    These fields should not be treated as settled until the adjuster reviews the underlying evidence.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 md:grid-cols-2">
                    {riskyFields.map((field) => (
                      <div key={field.id} className="rounded-xl border border-warning/20 bg-background px-4 py-3">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-medium text-foreground">{field.label}</p>
                          <Badge
                            variant="outline"
                            className={cn("text-[10px] capitalize", getConfidenceColor(field.confidence))}
                          >
                            {field.confidence}
                          </Badge>
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground">
                          {field.value || 'Not confirmed from the available packet'}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* Field Groups */}
            {Object.entries(groupedFields).map(([category, fields]) => {
              const config = CATEGORY_CONFIG[category as ExtractedField['category']];
              
              return (
                <Card key={category}>
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">{config.icon}</span>
                      <CardTitle className="text-base">{config.label}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {fields.map((field) => (
                        <div 
                          key={field.id}
                          className={cn(
                            "flex items-start justify-between p-3 rounded-lg border transition-colors",
                            field.confidence === 'low' || field.confidence === 'unverified'
                              ? "border-warning/50 bg-warning/5"
                              : field.confidence === 'medium'
                                ? "border-primary/20 bg-primary/5 hover:bg-primary/10"
                                : "border-border bg-card hover:bg-muted/30"
                          )}
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium text-muted-foreground">
                                {field.label}
                              </p>
                              <Badge 
                                variant="outline" 
                                className={cn("text-[10px] capitalize px-1.5", getConfidenceColor(field.confidence))}
                              >
                                {field.confidence}
                              </Badge>
                            </div>
                            <p className={cn(
                              "text-sm mt-1",
                              field.value ? "text-foreground" : "text-muted-foreground italic"
                            )}>
                              {field.value || 'Not found in documents'}
                            </p>
                            <p className="mt-2 text-[11px] uppercase tracking-wide text-muted-foreground">
                              {field.confidence === 'high'
                                ? 'Safe to use in the draft brief'
                                : field.confidence === 'medium'
                                  ? 'Use with quick human validation'
                                  : 'Needs confirmation before decisioning'}
                            </p>
                          </div>
                          {field.source && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs gap-1 text-muted-foreground hover:text-primary flex-shrink-0"
                              onClick={() => openCitation(field.source!)}
                            >
                              View source
                              <ExternalLink className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
            
            {/* Action Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                {lowConfidenceCount > 0 
                  ? `${lowConfidenceCount} field${lowConfidenceCount > 1 ? 's' : ''} may need verification`
                  : 'All fields extracted with high confidence'}
              </p>
              <Button onClick={() => setCurrentStep('issues')} className="gap-2">
                Review Issues
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
        
        {/* Source Preview Panel */}
        <div className="w-80 border-l border-border bg-muted/30 p-4 hidden lg:block">
          <div className="sticky top-4">
            <h3 className="font-medium text-sm text-foreground mb-3">Source Documents</h3>
            <div className="space-y-2">
              {claim.documents.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => handleDocumentPreview(doc.fileName)}
                  className="w-full text-left p-3 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start gap-2">
                    <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {doc.fileName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {doc.pageCount} page{doc.pageCount > 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            
            <div className="mt-6 p-3 rounded-lg bg-card border border-border">
              <p className="text-xs text-muted-foreground">
                Click &quot;View source&quot; on any field to see the exact document excerpt it was extracted from.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
