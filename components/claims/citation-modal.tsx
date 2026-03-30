"use client";

import { useClaimsStore } from "@/lib/claims-store";
import { toast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { FileText, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CitationModal() {
  const { selectedCitation, isCitationModalOpen, closeCitation, logAction } = useClaimsStore();
  
  if (!selectedCitation) return null;

  const handleViewFullDocument = () => {
    logAction(
      'Full document preview requested',
      'Sarah Chen',
      `Requested full document preview for ${selectedCitation.documentName}.`,
      'review',
    );
    toast({
      title: 'Full document viewer stub',
      description:
        'This prototype shows grounded excerpts. In the full product, this action would open the full source document viewer.',
    });
  };
  
  return (
    <Dialog open={isCitationModalOpen} onOpenChange={closeCitation}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-muted-foreground" />
            <DialogTitle>Source Citation</DialogTitle>
          </div>
          <DialogDescription>
            Extracted from the original document
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Document Info */}
          <div className="p-3 rounded-lg bg-muted/50 border border-border">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-foreground truncate max-w-[300px]">
                  {selectedCitation.documentName}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Page {selectedCitation.pageNumber}
                </p>
              </div>
              <Badge variant="outline" className="text-xs">
                Source Document
              </Badge>
            </div>
          </div>
          
          {/* Excerpt */}
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
              Extracted Text
            </p>
            <div className="p-4 rounded-lg bg-card border border-border">
              <p className="text-sm text-foreground leading-relaxed">
                &quot;{selectedCitation.excerpt}&quot;
              </p>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-muted-foreground">
              Characters {selectedCitation.highlightStart}-{selectedCitation.highlightEnd}
            </p>
            <Button variant="outline" size="sm" className="gap-1" onClick={handleViewFullDocument}>
              <ExternalLink className="w-3 h-3" />
              View Full Document
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
