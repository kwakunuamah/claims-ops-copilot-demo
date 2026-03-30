"use client";

import { useClaimsStore } from "@/lib/claims-store";
import { AppHeader } from "@/components/claims/app-header";
import { CaseSelector } from "@/components/claims/case-selector";
import { WorkflowProgress } from "@/components/claims/workflow-progress";
import { CitationModal } from "@/components/claims/citation-modal";
import { IntakeScreen } from "@/components/claims/screens/intake-screen";
import { ExtractionScreen } from "@/components/claims/screens/extraction-screen";
import { IssuesScreen } from "@/components/claims/screens/issues-screen";
import { BriefScreen } from "@/components/claims/screens/brief-screen";
import { ReviewScreen } from "@/components/claims/screens/review-screen";
import { AuditScreen } from "@/components/claims/screens/audit-screen";

export default function ClaimsOpsCopilot() {
  const { currentStep, getCurrentCase } = useClaimsStore();
  const currentCase = getCurrentCase();
  
  if (!currentCase) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Loading claim data...</p>
      </div>
    );
  }
  
  const renderScreen = () => {
    switch (currentStep) {
      case 'intake':
        return <IntakeScreen claim={currentCase} />;
      case 'extraction':
        return <ExtractionScreen claim={currentCase} />;
      case 'issues':
        return <IssuesScreen claim={currentCase} />;
      case 'brief':
        return <BriefScreen claim={currentCase} />;
      case 'review':
        return <ReviewScreen claim={currentCase} />;
      case 'audit':
        return <AuditScreen claim={currentCase} />;
      default:
        return <IntakeScreen claim={currentCase} />;
    }
  };
  
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <AppHeader />
      
      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Case Selector Sidebar */}
        <CaseSelector />
        
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Workflow Progress Bar */}
          <WorkflowProgress />
          
          {/* Screen Content */}
          <div className="flex-1 overflow-auto">
            {renderScreen()}
          </div>
        </div>
      </div>
      
      {/* Citation Modal */}
      <CitationModal />
    </div>
  );
}
