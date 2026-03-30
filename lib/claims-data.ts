// Types for Claims Ops Copilot

export type DocumentType = 
  | 'employer_incident_report'
  | 'worker_statement'
  | 'medical_note'
  | 'state_claim_form'
  | 'wage_statement'
  | 'witness_statement';

export type ProcessingState = 
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'needs_review';

export type ConfidenceLevel = 'high' | 'medium' | 'low' | 'unverified';

export type IssueType = 'missing' | 'conflicting' | 'needs_confirmation';

export type IssueSeverity = 'high' | 'medium' | 'low';

export type ClaimReadiness = 'ready' | 'needs_info' | 'high_risk_gap' | 'not_ready';

export type WorkflowStep = 'intake' | 'extraction' | 'issues' | 'brief' | 'review' | 'audit';

export type ClaimOutcome = 'pending_review' | 'approved_for_export' | 'manual_followup';

export type FollowupTaskStatus = 'open' | 'in_progress' | 'completed';

export type ExportArtifactType = 'pdf_brief' | 'claim_note' | 'structured_data';

export interface UploadedDocument {
  id: string;
  fileName: string;
  documentType: DocumentType;
  sourceChannel: string;
  uploadedAt: string;
  processingState: ProcessingState;
  confidence: ConfidenceLevel;
  pageCount: number;
  fileSize: string;
  errorMessage?: string;
}

export interface SourceCitation {
  documentId: string;
  documentName: string;
  pageNumber: number;
  excerpt: string;
  highlightStart: number;
  highlightEnd: number;
}

export interface ExtractedField {
  id: string;
  label: string;
  value: string | null;
  confidence: ConfidenceLevel;
  source: SourceCitation | null;
  isEdited: boolean;
  category: 'worker' | 'employer' | 'injury' | 'medical' | 'employment';
}

export interface ClaimIssue {
  id: string;
  type: IssueType;
  title: string;
  description: string;
  severity: IssueSeverity;
  field?: string;
  sources: SourceCitation[];
  suggestedAction: string;
  status: 'open' | 'resolved' | 'dismissed' | 'needs_followup';
  resolvedBy?: string;
  resolvedAt?: string;
}

export interface ClaimBrief {
  claimSnapshot: string;
  incidentSummary: string;
  evidenceReviewed: string[];
  medicalStatus: string;
  workStatus: string;
  openQuestions: string[];
  draftRationale: string;
  isEdited: boolean;
  lastEditedBy?: string;
  lastEditedAt?: string;
}

export interface FollowupTask {
  id: string;
  title: string;
  owner: string;
  dueLabel: string;
  channel: string;
  status: FollowupTaskStatus;
  notes?: string;
  createdAt: string;
}

export interface ExceptionSummary {
  headline: string;
  reason: string;
  missingItems: string[];
  followupOwner: string;
  recommendedPath: string;
}

export interface ReviewAction {
  action: 'approved' | 'edited' | 'sent_back' | 'followup_requested';
  reviewerName: string;
  timestamp: string;
  notes?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  details: string;
  category: 'upload' | 'extraction' | 'issue' | 'edit' | 'review' | 'export';
}

export interface ExportArtifact {
  id: string;
  type: ExportArtifactType;
  label: string;
  exportedAt: string;
  exportedBy: string;
}

export interface ClaimCase {
  id: string;
  claimNumber: string;
  jurisdiction: string;
  employer: {
    name: string;
    address: string;
    contact: string;
  };
  worker: {
    name: string;
    dateOfBirth: string;
    ssn: string;
    address: string;
    phone: string;
  };
  receivedAt: string;
  currentStep: WorkflowStep;
  readiness: ClaimReadiness;
  outcome: ClaimOutcome;
  documents: UploadedDocument[];
  extractedFields: ExtractedField[];
  issues: ClaimIssue[];
  brief: ClaimBrief | null;
  followupTasks: FollowupTask[];
  exceptionSummary?: ExceptionSummary;
  reviewHistory: ReviewAction[];
  auditLog: AuditLogEntry[];
  exportArtifacts: ExportArtifact[];
  assignedTo: string;
  caseType: 'straightforward' | 'ambiguous' | 'failure';
}

// Sample data for 3 cases

export const SAMPLE_CASES: ClaimCase[] = [
  // CASE 1 - Straightforward
  {
    id: 'case-001',
    claimNumber: 'WC-2026-0847',
    jurisdiction: 'California',
    employer: {
      name: 'Pacific Coast Manufacturing',
      address: '1200 Industrial Blvd, Oakland, CA 94607',
      contact: 'HR Dept - claims@pacificcoast.com'
    },
    worker: {
      name: 'Michael Rodriguez',
      dateOfBirth: '1985-06-14',
      ssn: '***-**-4521',
      address: '456 Oak Street, Fremont, CA 94538',
      phone: '(510) 555-0142'
    },
    receivedAt: '2026-03-28T09:15:00Z',
    currentStep: 'brief',
    readiness: 'ready',
    outcome: 'pending_review',
    caseType: 'straightforward',
    assignedTo: 'Sarah Chen',
    documents: [
      {
        id: 'doc-001-1',
        fileName: 'Employer_Incident_Report_WC2026-0847.pdf',
        documentType: 'employer_incident_report',
        sourceChannel: 'Employer Portal',
        uploadedAt: '2026-03-28T09:15:00Z',
        processingState: 'completed',
        confidence: 'high',
        pageCount: 2,
        fileSize: '245 KB'
      },
      {
        id: 'doc-001-2',
        fileName: 'Worker_Statement_Rodriguez.pdf',
        documentType: 'worker_statement',
        sourceChannel: 'Email Attachment',
        uploadedAt: '2026-03-28T09:18:00Z',
        processingState: 'completed',
        confidence: 'high',
        pageCount: 1,
        fileSize: '128 KB'
      },
      {
        id: 'doc-001-3',
        fileName: 'Initial_Medical_Note_DrPatel.pdf',
        documentType: 'medical_note',
        sourceChannel: 'Provider Fax',
        uploadedAt: '2026-03-28T10:02:00Z',
        processingState: 'completed',
        confidence: 'high',
        pageCount: 3,
        fileSize: '312 KB'
      },
      {
        id: 'doc-001-4',
        fileName: 'CA_DWC1_Form.pdf',
        documentType: 'state_claim_form',
        sourceChannel: 'State Portal',
        uploadedAt: '2026-03-28T10:15:00Z',
        processingState: 'completed',
        confidence: 'high',
        pageCount: 2,
        fileSize: '189 KB'
      }
    ],
    extractedFields: [
      { id: 'f1', label: 'Injured Worker', value: 'Michael Rodriguez', confidence: 'high', source: { documentId: 'doc-001-1', documentName: 'Employer_Incident_Report_WC2026-0847.pdf', pageNumber: 1, excerpt: 'Employee Name: Michael Rodriguez', highlightStart: 45, highlightEnd: 62 }, isEdited: false, category: 'worker' },
      { id: 'f2', label: 'Date of Birth', value: 'June 14, 1985', confidence: 'high', source: { documentId: 'doc-001-4', documentName: 'CA_DWC1_Form.pdf', pageNumber: 1, excerpt: 'DOB: 06/14/1985', highlightStart: 120, highlightEnd: 136 }, isEdited: false, category: 'worker' },
      { id: 'f3', label: 'Employer', value: 'Pacific Coast Manufacturing', confidence: 'high', source: { documentId: 'doc-001-1', documentName: 'Employer_Incident_Report_WC2026-0847.pdf', pageNumber: 1, excerpt: 'Company: Pacific Coast Manufacturing', highlightStart: 12, highlightEnd: 40 }, isEdited: false, category: 'employer' },
      { id: 'f4', label: 'Injury Date', value: 'March 25, 2026', confidence: 'high', source: { documentId: 'doc-001-1', documentName: 'Employer_Incident_Report_WC2026-0847.pdf', pageNumber: 1, excerpt: 'Date of Incident: 03/25/2026', highlightStart: 78, highlightEnd: 105 }, isEdited: false, category: 'injury' },
      { id: 'f5', label: 'Injury Location', value: 'Warehouse Loading Dock, Bay 4', confidence: 'high', source: { documentId: 'doc-001-1', documentName: 'Employer_Incident_Report_WC2026-0847.pdf', pageNumber: 1, excerpt: 'Location: Warehouse Loading Dock, Bay 4', highlightStart: 112, highlightEnd: 150 }, isEdited: false, category: 'injury' },
      { id: 'f6', label: 'Mechanism of Injury', value: 'Lifting heavy equipment (approx. 75 lbs)', confidence: 'high', source: { documentId: 'doc-001-2', documentName: 'Worker_Statement_Rodriguez.pdf', pageNumber: 1, excerpt: 'I was lifting a heavy motor assembly, about 75 pounds', highlightStart: 45, highlightEnd: 98 }, isEdited: false, category: 'injury' },
      { id: 'f7', label: 'Body Part', value: 'Lower back (lumbar spine)', confidence: 'high', source: { documentId: 'doc-001-3', documentName: 'Initial_Medical_Note_DrPatel.pdf', pageNumber: 1, excerpt: 'Primary complaint: Acute lumbar strain', highlightStart: 67, highlightEnd: 105 }, isEdited: false, category: 'injury' },
      { id: 'f8', label: 'Initial Treating Provider', value: 'Dr. Anita Patel, MD - Bay Area Occupational Health', confidence: 'high', source: { documentId: 'doc-001-3', documentName: 'Initial_Medical_Note_DrPatel.pdf', pageNumber: 1, excerpt: 'Provider: Anita Patel, MD\nBay Area Occupational Health', highlightStart: 5, highlightEnd: 58 }, isEdited: false, category: 'medical' },
      { id: 'f9', label: 'Work Status', value: 'Modified duty - no lifting over 10 lbs', confidence: 'high', source: { documentId: 'doc-001-3', documentName: 'Initial_Medical_Note_DrPatel.pdf', pageNumber: 2, excerpt: 'Work Restrictions: Modified duty, no lifting over 10 lbs for 2 weeks', highlightStart: 234, highlightEnd: 302 }, isEdited: false, category: 'medical' },
      { id: 'f10', label: 'Weekly Wages', value: '$1,245.00', confidence: 'high', source: { documentId: 'doc-001-4', documentName: 'CA_DWC1_Form.pdf', pageNumber: 2, excerpt: 'Average Weekly Wage: $1,245.00', highlightStart: 156, highlightEnd: 186 }, isEdited: false, category: 'employment' },
      { id: 'f11', label: 'Job Title', value: 'Warehouse Associate', confidence: 'high', source: { documentId: 'doc-001-1', documentName: 'Employer_Incident_Report_WC2026-0847.pdf', pageNumber: 1, excerpt: 'Job Title: Warehouse Associate', highlightStart: 65, highlightEnd: 95 }, isEdited: false, category: 'employment' },
      { id: 'f12', label: 'Witness', value: 'James Wilson (Supervisor)', confidence: 'high', source: { documentId: 'doc-001-1', documentName: 'Employer_Incident_Report_WC2026-0847.pdf', pageNumber: 2, excerpt: 'Witness: James Wilson, Shift Supervisor', highlightStart: 12, highlightEnd: 51 }, isEdited: false, category: 'injury' }
    ],
    issues: [
      {
        id: 'issue-001-1',
        type: 'needs_confirmation',
        title: 'Return to work date confirmation',
        description: 'Medical note indicates 2-week modified duty restriction starting March 26. Confirm anticipated return to full duty date.',
        severity: 'low',
        field: 'Work Status',
        sources: [{ documentId: 'doc-001-3', documentName: 'Initial_Medical_Note_DrPatel.pdf', pageNumber: 2, excerpt: 'Work Restrictions: Modified duty, no lifting over 10 lbs for 2 weeks', highlightStart: 234, highlightEnd: 302 }],
        suggestedAction: 'Schedule follow-up with provider to confirm return to work timeline',
        status: 'resolved',
        resolvedBy: 'Sarah Chen',
        resolvedAt: '2026-03-28T14:30:00Z'
      }
    ],
    brief: {
      claimSnapshot: 'First-touch workers\' compensation claim for acute lumbar strain sustained during routine warehouse duties. All documentation consistent and complete. Claim appears straightforward with clear mechanism, consistent injury narrative, and appropriate initial medical treatment.',
      incidentSummary: 'On March 25, 2026, Michael Rodriguez, a Warehouse Associate at Pacific Coast Manufacturing, sustained an acute lumbar strain while lifting a heavy motor assembly (approximately 75 lbs) at the Warehouse Loading Dock, Bay 4. The incident was witnessed by Shift Supervisor James Wilson. Worker immediately reported the injury and was referred to Bay Area Occupational Health.',
      evidenceReviewed: [
        'Employer Incident Report (2 pages) - Complete and consistent',
        'Worker Statement (1 page) - Consistent with employer report',
        'Initial Medical Note from Dr. Patel (3 pages) - Diagnosis confirmed',
        'CA DWC-1 Form (2 pages) - Properly filed'
      ],
      medicalStatus: 'Diagnosed with acute lumbar strain by Dr. Anita Patel at Bay Area Occupational Health. Initial treatment includes modified duty restrictions (no lifting over 10 lbs) for 2 weeks, prescribed physical therapy evaluation, and over-the-counter pain management.',
      workStatus: 'Worker currently on modified duty with lifting restrictions. Employer has confirmed availability of modified duty assignment. Anticipated return to full duty pending follow-up evaluation.',
      openQuestions: [
        'Confirm return-to-work timeline after 2-week follow-up'
      ],
      draftRationale: 'Based on the consistent documentation across all sources, clear mechanism of injury, witnessed incident, and appropriate medical care, this claim appears ready for adjuster review and processing. No significant compensability concerns identified at first touch. Recommend proceeding with standard claims setup and benefit calculation.',
      isEdited: false
    },
    followupTasks: [
      {
        id: 'task-001-1',
        title: 'Confirm follow-up return-to-work date with provider',
        owner: 'Sarah Chen',
        dueLabel: 'Completed',
        channel: 'Provider call',
        status: 'completed',
        notes: 'Employer confirmed modified duty is available pending provider follow-up.',
        createdAt: '2026-03-28T10:21:00Z'
      }
    ],
    reviewHistory: [],
    auditLog: [
      { id: 'al-1', timestamp: '2026-03-28T09:15:00Z', action: 'Documents uploaded', actor: 'System', details: 'Employer Incident Report uploaded via Employer Portal', category: 'upload' },
      { id: 'al-2', timestamp: '2026-03-28T09:18:00Z', action: 'Documents uploaded', actor: 'System', details: 'Worker Statement uploaded via Email', category: 'upload' },
      { id: 'al-3', timestamp: '2026-03-28T10:02:00Z', action: 'Documents uploaded', actor: 'System', details: 'Medical Note uploaded via Provider Fax', category: 'upload' },
      { id: 'al-4', timestamp: '2026-03-28T10:15:00Z', action: 'Documents uploaded', actor: 'System', details: 'CA DWC-1 Form uploaded via State Portal', category: 'upload' },
      { id: 'al-5', timestamp: '2026-03-28T10:20:00Z', action: 'Extraction completed', actor: 'System', details: '12 fields extracted with high confidence', category: 'extraction' },
      { id: 'al-6', timestamp: '2026-03-28T10:21:00Z', action: 'Issue flagged', actor: 'System', details: 'Return to work date confirmation needed', category: 'issue' },
      { id: 'al-7', timestamp: '2026-03-28T14:30:00Z', action: 'Issue resolved', actor: 'Sarah Chen', details: 'Return to work date confirmed with employer', category: 'issue' },
      { id: 'al-8', timestamp: '2026-03-28T14:35:00Z', action: 'Brief generated', actor: 'System', details: 'Draft claim brief generated for review', category: 'extraction' }
    ],
    exportArtifacts: []
  },
  
  // CASE 2 - Ambiguous / Edge Case
  {
    id: 'case-002',
    claimNumber: 'WC-2026-0852',
    jurisdiction: 'California',
    employer: {
      name: 'Golden State Logistics',
      address: '890 Commerce Way, San Jose, CA 95112',
      contact: 'Risk Management - risk@gsl.com'
    },
    worker: {
      name: 'Jennifer Martinez',
      dateOfBirth: '1978-11-22',
      ssn: '***-**-7834',
      address: '1245 Maple Ave, Santa Clara, CA 95050',
      phone: '(408) 555-0287'
    },
    receivedAt: '2026-03-27T14:22:00Z',
    currentStep: 'issues',
    readiness: 'needs_info',
    outcome: 'pending_review',
    caseType: 'ambiguous',
    assignedTo: 'Sarah Chen',
    documents: [
      {
        id: 'doc-002-1',
        fileName: 'Employer_Report_GSL_Martinez.pdf',
        documentType: 'employer_incident_report',
        sourceChannel: 'Employer Portal',
        uploadedAt: '2026-03-27T14:22:00Z',
        processingState: 'completed',
        confidence: 'high',
        pageCount: 2,
        fileSize: '267 KB'
      },
      {
        id: 'doc-002-2',
        fileName: 'Martinez_Worker_Statement.pdf',
        documentType: 'worker_statement',
        sourceChannel: 'Claims Email',
        uploadedAt: '2026-03-27T15:45:00Z',
        processingState: 'completed',
        confidence: 'medium',
        pageCount: 2,
        fileSize: '156 KB'
      },
      {
        id: 'doc-002-3',
        fileName: 'Urgent_Care_Notes_Martinez.pdf',
        documentType: 'medical_note',
        sourceChannel: 'Provider Fax',
        uploadedAt: '2026-03-28T08:30:00Z',
        processingState: 'completed',
        confidence: 'medium',
        pageCount: 4,
        fileSize: '445 KB'
      },
      {
        id: 'doc-002-4',
        fileName: 'CA_DWC1_Martinez.pdf',
        documentType: 'state_claim_form',
        sourceChannel: 'State Portal',
        uploadedAt: '2026-03-28T09:00:00Z',
        processingState: 'completed',
        confidence: 'high',
        pageCount: 2,
        fileSize: '201 KB'
      }
    ],
    extractedFields: [
      { id: 'f2-1', label: 'Injured Worker', value: 'Jennifer Martinez', confidence: 'high', source: { documentId: 'doc-002-1', documentName: 'Employer_Report_GSL_Martinez.pdf', pageNumber: 1, excerpt: 'Employee: Jennifer Martinez', highlightStart: 34, highlightEnd: 52 }, isEdited: false, category: 'worker' },
      { id: 'f2-2', label: 'Date of Birth', value: 'November 22, 1978', confidence: 'high', source: { documentId: 'doc-002-4', documentName: 'CA_DWC1_Martinez.pdf', pageNumber: 1, excerpt: 'DOB: 11/22/1978', highlightStart: 89, highlightEnd: 105 }, isEdited: false, category: 'worker' },
      { id: 'f2-3', label: 'Employer', value: 'Golden State Logistics', confidence: 'high', source: { documentId: 'doc-002-1', documentName: 'Employer_Report_GSL_Martinez.pdf', pageNumber: 1, excerpt: 'Golden State Logistics - Incident Report', highlightStart: 0, highlightEnd: 40 }, isEdited: false, category: 'employer' },
      { id: 'f2-4', label: 'Injury Date', value: 'March 3, 2026 (Employer) / March 4, 2026 (Worker)', confidence: 'low', source: null, isEdited: false, category: 'injury' },
      { id: 'f2-5', label: 'Injury Location', value: 'Distribution Center, Aisle 12', confidence: 'high', source: { documentId: 'doc-002-1', documentName: 'Employer_Report_GSL_Martinez.pdf', pageNumber: 1, excerpt: 'Location of Incident: Distribution Center, Aisle 12', highlightStart: 145, highlightEnd: 196 }, isEdited: false, category: 'injury' },
      { id: 'f2-6', label: 'Mechanism of Injury', value: 'Slip and fall on wet floor', confidence: 'high', source: { documentId: 'doc-002-2', documentName: 'Martinez_Worker_Statement.pdf', pageNumber: 1, excerpt: 'I slipped on water that had leaked from a pallet', highlightStart: 67, highlightEnd: 115 }, isEdited: false, category: 'injury' },
      { id: 'f2-7', label: 'Body Part', value: 'Lower back (Employer) / Lower back and left shoulder (Worker)', confidence: 'low', source: null, isEdited: false, category: 'injury' },
      { id: 'f2-8', label: 'Initial Treating Provider', value: 'Valley Urgent Care - Dr. Robert Kim', confidence: 'medium', source: { documentId: 'doc-002-3', documentName: 'Urgent_Care_Notes_Martinez.pdf', pageNumber: 1, excerpt: 'Attending: Robert Kim, MD', highlightStart: 23, highlightEnd: 48 }, isEdited: false, category: 'medical' },
      { id: 'f2-9', label: 'Work Status', value: 'Unclear - note references restrictions but no specific status', confidence: 'low', source: { documentId: 'doc-002-3', documentName: 'Urgent_Care_Notes_Martinez.pdf', pageNumber: 3, excerpt: 'Recommend activity restrictions pending orthopedic evaluation', highlightStart: 456, highlightEnd: 516 }, isEdited: false, category: 'medical' },
      { id: 'f2-10', label: 'Weekly Wages', value: '$1,089.00', confidence: 'high', source: { documentId: 'doc-002-4', documentName: 'CA_DWC1_Martinez.pdf', pageNumber: 2, excerpt: 'Avg Weekly Wage: $1,089.00', highlightStart: 178, highlightEnd: 204 }, isEdited: false, category: 'employment' },
      { id: 'f2-11', label: 'Job Title', value: 'Inventory Specialist', confidence: 'high', source: { documentId: 'doc-002-1', documentName: 'Employer_Report_GSL_Martinez.pdf', pageNumber: 1, excerpt: 'Position: Inventory Specialist', highlightStart: 56, highlightEnd: 86 }, isEdited: false, category: 'employment' },
      { id: 'f2-12', label: 'Witness', value: 'None documented', confidence: 'medium', source: { documentId: 'doc-002-1', documentName: 'Employer_Report_GSL_Martinez.pdf', pageNumber: 2, excerpt: 'Witnesses: None present at time of incident', highlightStart: 34, highlightEnd: 77 }, isEdited: false, category: 'injury' }
    ],
    issues: [
      {
        id: 'issue-002-1',
        type: 'conflicting',
        title: 'Injury date mismatch',
        description: 'Employer incident report states injury occurred on March 3, 2026. Worker statement indicates the injury happened on March 4, 2026 during the "morning shift."',
        severity: 'high',
        field: 'Injury Date',
        sources: [
          { documentId: 'doc-002-1', documentName: 'Employer_Report_GSL_Martinez.pdf', pageNumber: 1, excerpt: 'Date of Incident: 03/03/2026', highlightStart: 112, highlightEnd: 140 },
          { documentId: 'doc-002-2', documentName: 'Martinez_Worker_Statement.pdf', pageNumber: 1, excerpt: 'On March 4th during my morning shift, I was walking...', highlightStart: 0, highlightEnd: 54 }
        ],
        suggestedAction: 'Contact worker and employer to clarify actual date of injury. Check time clock records.',
        status: 'open'
      },
      {
        id: 'issue-002-2',
        type: 'conflicting',
        title: 'Body part discrepancy',
        description: 'Employer report lists only lower back injury. Worker statement and medical note indicate both lower back AND left shoulder involvement.',
        severity: 'medium',
        field: 'Body Part',
        sources: [
          { documentId: 'doc-002-1', documentName: 'Employer_Report_GSL_Martinez.pdf', pageNumber: 1, excerpt: 'Body Part Injured: Lower back', highlightStart: 198, highlightEnd: 228 },
          { documentId: 'doc-002-2', documentName: 'Martinez_Worker_Statement.pdf', pageNumber: 1, excerpt: 'my back and left shoulder hit the ground hard', highlightStart: 134, highlightEnd: 179 },
          { documentId: 'doc-002-3', documentName: 'Urgent_Care_Notes_Martinez.pdf', pageNumber: 2, excerpt: 'Exam findings: Tenderness lumbar paraspinals, limited ROM left shoulder', highlightStart: 89, highlightEnd: 160 }
        ],
        suggestedAction: 'Update employer report to include shoulder. Ensure all body parts documented for proper treatment authorization.',
        status: 'open'
      },
      {
        id: 'issue-002-3',
        type: 'needs_confirmation',
        title: 'Work status unclear',
        description: 'Medical note recommends "activity restrictions pending orthopedic evaluation" but does not specify if worker can return to modified duty or requires off-work status.',
        severity: 'high',
        field: 'Work Status',
        sources: [
          { documentId: 'doc-002-3', documentName: 'Urgent_Care_Notes_Martinez.pdf', pageNumber: 3, excerpt: 'Recommend activity restrictions pending orthopedic evaluation', highlightStart: 456, highlightEnd: 516 }
        ],
        suggestedAction: 'Request work status clarification from treating provider. Schedule orthopedic evaluation.',
        status: 'open'
      },
      {
        id: 'issue-002-4',
        type: 'missing',
        title: 'No witness documentation',
        description: 'Incident occurred with no witnesses present. Consider requesting security camera footage or additional corroborating documentation.',
        severity: 'low',
        field: 'Witness',
        sources: [
          { documentId: 'doc-002-1', documentName: 'Employer_Report_GSL_Martinez.pdf', pageNumber: 2, excerpt: 'Witnesses: None present at time of incident', highlightStart: 34, highlightEnd: 77 }
        ],
        suggestedAction: 'Request security footage from Distribution Center Aisle 12 for date range March 3-4.',
        status: 'open'
      }
    ],
    brief: {
      claimSnapshot: 'First-touch workers\' compensation claim for slip and fall injury. MULTIPLE INCONSISTENCIES REQUIRE RESOLUTION before proceeding. Key conflicts identified in injury date and body parts affected. Work status pending clarification.',
      incidentSummary: 'Jennifer Martinez, an Inventory Specialist at Golden State Logistics, sustained injuries in a slip and fall incident at the Distribution Center, Aisle 12. Worker reports slipping on water leaked from a pallet. CONFLICTING DATES: Employer report states March 3, 2026; worker statement indicates March 4, 2026. No witnesses present.',
      evidenceReviewed: [
        'Employer Incident Report (2 pages) - Date conflict noted',
        'Worker Statement (2 pages) - Body part expansion noted',
        'Urgent Care Notes (4 pages) - Work status unclear',
        'CA DWC-1 Form (2 pages) - Complete'
      ],
      medicalStatus: 'Evaluated at Valley Urgent Care by Dr. Robert Kim. Findings include tenderness in lumbar paraspinals and limited range of motion in left shoulder. Activity restrictions recommended pending orthopedic evaluation. SPECIFIC WORK STATUS NOT DOCUMENTED.',
      workStatus: 'UNCLEAR - Medical note references restrictions but does not specify modified duty availability or off-work status. Orthopedic evaluation pending.',
      openQuestions: [
        'Resolve injury date discrepancy (March 3 vs March 4)',
        'Confirm all affected body parts for documentation',
        'Obtain specific work status from provider',
        'Request security footage for incident verification'
      ],
      draftRationale: 'This claim requires additional information before proceeding to standard processing. The date discrepancy and body part inconsistency must be resolved to ensure accurate claim documentation and proper benefits calculation. Work status clarification is critical for temporary disability determination. Recommend immediate follow-up on open issues before finalizing claim setup.',
      isEdited: false
    },
    followupTasks: [
      {
        id: 'task-002-1',
        title: 'Request security footage for aisle 12 incident window',
        owner: 'Risk Management - Golden State Logistics',
        dueLabel: 'Today 5:00 PM',
        channel: 'Employer email',
        status: 'open',
        notes: 'Supports fact pattern if witness documentation remains unavailable.',
        createdAt: '2026-03-28T09:07:00Z'
      }
    ],
    reviewHistory: [],
    auditLog: [
      { id: 'al2-1', timestamp: '2026-03-27T14:22:00Z', action: 'Documents uploaded', actor: 'System', details: 'Employer Incident Report uploaded via Employer Portal', category: 'upload' },
      { id: 'al2-2', timestamp: '2026-03-27T15:45:00Z', action: 'Documents uploaded', actor: 'System', details: 'Worker Statement uploaded via Claims Email', category: 'upload' },
      { id: 'al2-3', timestamp: '2026-03-28T08:30:00Z', action: 'Documents uploaded', actor: 'System', details: 'Urgent Care Notes uploaded via Provider Fax', category: 'upload' },
      { id: 'al2-4', timestamp: '2026-03-28T09:00:00Z', action: 'Documents uploaded', actor: 'System', details: 'CA DWC-1 Form uploaded via State Portal', category: 'upload' },
      { id: 'al2-5', timestamp: '2026-03-28T09:05:00Z', action: 'Extraction completed', actor: 'System', details: '12 fields extracted, 3 with low confidence', category: 'extraction' },
      { id: 'al2-6', timestamp: '2026-03-28T09:06:00Z', action: 'Issue flagged', actor: 'System', details: 'Injury date mismatch detected', category: 'issue' },
      { id: 'al2-7', timestamp: '2026-03-28T09:06:00Z', action: 'Issue flagged', actor: 'System', details: 'Body part discrepancy detected', category: 'issue' },
      { id: 'al2-8', timestamp: '2026-03-28T09:06:00Z', action: 'Issue flagged', actor: 'System', details: 'Work status unclear', category: 'issue' },
      { id: 'al2-9', timestamp: '2026-03-28T09:06:00Z', action: 'Issue flagged', actor: 'System', details: 'No witness documentation', category: 'issue' }
    ],
    exportArtifacts: []
  },
  
  // CASE 3 - Failure Mode
  {
    id: 'case-003',
    claimNumber: 'WC-2026-0861',
    jurisdiction: 'California',
    employer: {
      name: 'Sunset Hospitality Group',
      address: '2100 Hotel Circle, San Diego, CA 92108',
      contact: 'HR Department'
    },
    worker: {
      name: 'David Thompson',
      dateOfBirth: '1990-03-08',
      ssn: '***-**-2156',
      address: '789 Palm Drive, Chula Vista, CA 91910',
      phone: '(619) 555-0194'
    },
    receivedAt: '2026-03-29T11:45:00Z',
    currentStep: 'intake',
    readiness: 'not_ready',
    outcome: 'manual_followup',
    caseType: 'failure',
    assignedTo: 'Sarah Chen',
    documents: [
      {
        id: 'doc-003-1',
        fileName: 'Employer_Report_Sunset_Thompson.pdf',
        documentType: 'employer_incident_report',
        sourceChannel: 'Fax',
        uploadedAt: '2026-03-29T11:45:00Z',
        processingState: 'needs_review',
        confidence: 'low',
        pageCount: 2,
        fileSize: '1.2 MB',
        errorMessage: 'Document quality poor - multiple pages partially illegible'
      },
      {
        id: 'doc-003-2',
        fileName: 'Medical_Initial_Thompson.pdf',
        documentType: 'medical_note',
        sourceChannel: 'Provider Portal',
        uploadedAt: '2026-03-29T12:30:00Z',
        processingState: 'completed',
        confidence: 'medium',
        pageCount: 2,
        fileSize: '289 KB'
      },
      {
        id: 'doc-003-3',
        fileName: 'DWC1_Thompson_Partial.pdf',
        documentType: 'state_claim_form',
        sourceChannel: 'Email',
        uploadedAt: '2026-03-29T13:00:00Z',
        processingState: 'needs_review',
        confidence: 'low',
        pageCount: 1,
        fileSize: '145 KB',
        errorMessage: 'Form appears incomplete - page 2 missing'
      }
    ],
    extractedFields: [
      { id: 'f3-1', label: 'Injured Worker', value: 'David Thompson', confidence: 'medium', source: { documentId: 'doc-003-2', documentName: 'Medical_Initial_Thompson.pdf', pageNumber: 1, excerpt: 'Patient: David Thompson', highlightStart: 12, highlightEnd: 35 }, isEdited: false, category: 'worker' },
      { id: 'f3-2', label: 'Date of Birth', value: 'March 8, 1990', confidence: 'medium', source: { documentId: 'doc-003-2', documentName: 'Medical_Initial_Thompson.pdf', pageNumber: 1, excerpt: 'DOB: 03/08/1990', highlightStart: 45, highlightEnd: 61 }, isEdited: false, category: 'worker' },
      { id: 'f3-3', label: 'Employer', value: 'Sunset Hospitality Group (partial)', confidence: 'low', source: { documentId: 'doc-003-1', documentName: 'Employer_Report_Sunset_Thompson.pdf', pageNumber: 1, excerpt: '[Illegible]...Sunset Hospit...[Illegible]', highlightStart: 0, highlightEnd: 42 }, isEdited: false, category: 'employer' },
      { id: 'f3-4', label: 'Injury Date', value: null, confidence: 'unverified', source: null, isEdited: false, category: 'injury' },
      { id: 'f3-5', label: 'Injury Location', value: null, confidence: 'unverified', source: null, isEdited: false, category: 'injury' },
      { id: 'f3-6', label: 'Mechanism of Injury', value: 'Possible kitchen-related incident', confidence: 'low', source: { documentId: 'doc-003-2', documentName: 'Medical_Initial_Thompson.pdf', pageNumber: 1, excerpt: 'Chief complaint: Right hand burn, reports kitchen incident at work', highlightStart: 78, highlightEnd: 144 }, isEdited: false, category: 'injury' },
      { id: 'f3-7', label: 'Body Part', value: 'Right hand', confidence: 'medium', source: { documentId: 'doc-003-2', documentName: 'Medical_Initial_Thompson.pdf', pageNumber: 1, excerpt: 'Right hand burn', highlightStart: 95, highlightEnd: 110 }, isEdited: false, category: 'injury' },
      { id: 'f3-8', label: 'Initial Treating Provider', value: 'San Diego Occupational Medicine', confidence: 'medium', source: { documentId: 'doc-003-2', documentName: 'Medical_Initial_Thompson.pdf', pageNumber: 1, excerpt: 'San Diego Occupational Medicine', highlightStart: 0, highlightEnd: 31 }, isEdited: false, category: 'medical' },
      { id: 'f3-9', label: 'Work Status', value: null, confidence: 'unverified', source: null, isEdited: false, category: 'medical' },
      { id: 'f3-10', label: 'Weekly Wages', value: null, confidence: 'unverified', source: null, isEdited: false, category: 'employment' },
      { id: 'f3-11', label: 'Job Title', value: null, confidence: 'unverified', source: null, isEdited: false, category: 'employment' },
      { id: 'f3-12', label: 'Witness', value: null, confidence: 'unverified', source: null, isEdited: false, category: 'injury' }
    ],
    issues: [
      {
        id: 'issue-003-1',
        type: 'missing',
        title: 'Worker statement not received',
        description: 'No worker statement has been submitted. Worker account of the incident is required for claim processing.',
        severity: 'high',
        sources: [],
        suggestedAction: 'Contact worker to obtain statement. Follow up with employer on collection status.',
        status: 'open'
      },
      {
        id: 'issue-003-2',
        type: 'missing',
        title: 'Employer report illegible',
        description: 'Faxed employer incident report is largely illegible. Key fields including injury date, location, and job title cannot be extracted.',
        severity: 'high',
        sources: [
          { documentId: 'doc-003-1', documentName: 'Employer_Report_Sunset_Thompson.pdf', pageNumber: 1, excerpt: '[Multiple sections illegible due to poor scan quality]', highlightStart: 0, highlightEnd: 54 }
        ],
        suggestedAction: 'Request new copy of employer incident report via email or portal upload.',
        status: 'open'
      },
      {
        id: 'issue-003-3',
        type: 'missing',
        title: 'Incomplete state form',
        description: 'CA DWC-1 form appears to be missing page 2 containing wage information and employer certification.',
        severity: 'high',
        sources: [
          { documentId: 'doc-003-3', documentName: 'DWC1_Thompson_Partial.pdf', pageNumber: 1, excerpt: 'Page 1 of 2 received', highlightStart: 0, highlightEnd: 20 }
        ],
        suggestedAction: 'Request complete DWC-1 form from employer.',
        status: 'open'
      },
      {
        id: 'issue-003-4',
        type: 'missing',
        title: 'Injury date unknown',
        description: 'Cannot extract injury date from available documentation. Required for statute of limitations and benefit calculation.',
        severity: 'high',
        field: 'Injury Date',
        sources: [],
        suggestedAction: 'Obtain injury date from employer or worker statement.',
        status: 'open'
      },
      {
        id: 'issue-003-5',
        type: 'missing',
        title: 'Work status not documented',
        description: 'Medical note does not include work status or restrictions. Critical for temporary disability determination.',
        severity: 'high',
        field: 'Work Status',
        sources: [
          { documentId: 'doc-003-2', documentName: 'Medical_Initial_Thompson.pdf', pageNumber: 2, excerpt: '[Work status section blank]', highlightStart: 0, highlightEnd: 27 }
        ],
        suggestedAction: 'Request work status from treating provider.',
        status: 'open'
      },
      {
        id: 'issue-003-6',
        type: 'missing',
        title: 'Wage information unavailable',
        description: 'No wage documentation received. Required for benefit calculation.',
        severity: 'medium',
        field: 'Weekly Wages',
        sources: [],
        suggestedAction: 'Request wage statement from employer.',
        status: 'open'
      }
    ],
    brief: null,
    followupTasks: [
      {
        id: 'task-003-1',
        title: 'Request legible employer incident report',
        owner: 'Sunset Hospitality HR',
        dueLabel: 'Within 2 hours',
        channel: 'Portal re-upload',
        status: 'open',
        notes: 'Original fax is below OCR threshold.',
        createdAt: '2026-03-29T11:46:00Z'
      },
      {
        id: 'task-003-2',
        title: 'Obtain worker statement for first-touch review',
        owner: 'Intake Specialist',
        dueLabel: 'Today',
        channel: 'Outbound call',
        status: 'open',
        notes: 'Required before adjuster decisioning.',
        createdAt: '2026-03-29T13:06:00Z'
      },
      {
        id: 'task-003-3',
        title: 'Request full DWC-1 page 2 and wage details',
        owner: 'Employer contact',
        dueLabel: 'Today',
        channel: 'Email',
        status: 'open',
        notes: 'Missing wage and certification details.',
        createdAt: '2026-03-29T13:06:00Z'
      }
    ],
    exceptionSummary: {
      headline: 'AI halted before brief generation',
      reason: 'Critical claim facts are missing or unverified, so the system cannot produce a defensible first-touch brief.',
      missingItems: [
        'Legible employer incident report',
        'Worker statement',
        'Confirmed injury date',
        'Provider work status',
        'Complete DWC-1 wage details'
      ],
      followupOwner: 'Sarah Chen',
      recommendedPath: 'Route to manual follow-up, collect missing documents, then rerun extraction once the packet is complete.'
    },
    reviewHistory: [],
    auditLog: [
      { id: 'al3-1', timestamp: '2026-03-29T11:45:00Z', action: 'Documents uploaded', actor: 'System', details: 'Employer Incident Report uploaded via Fax - quality issues detected', category: 'upload' },
      { id: 'al3-2', timestamp: '2026-03-29T11:46:00Z', action: 'Processing issue', actor: 'System', details: 'OCR quality below threshold for Employer Report', category: 'extraction' },
      { id: 'al3-3', timestamp: '2026-03-29T12:30:00Z', action: 'Documents uploaded', actor: 'System', details: 'Medical Note uploaded via Provider Portal', category: 'upload' },
      { id: 'al3-4', timestamp: '2026-03-29T13:00:00Z', action: 'Documents uploaded', actor: 'System', details: 'DWC-1 Form uploaded via Email - incomplete', category: 'upload' },
      { id: 'al3-5', timestamp: '2026-03-29T13:05:00Z', action: 'Extraction completed', actor: 'System', details: 'Partial extraction: 5 fields unverified', category: 'extraction' },
      { id: 'al3-6', timestamp: '2026-03-29T13:06:00Z', action: 'Issue flagged', actor: 'System', details: '6 critical issues identified - human follow-up required', category: 'issue' }
    ],
    exportArtifacts: []
  }
];

// Helper functions
export function getDocumentTypeLabel(type: DocumentType): string {
  const labels: Record<DocumentType, string> = {
    employer_incident_report: 'Employer Incident Report',
    worker_statement: 'Worker Statement',
    medical_note: 'Medical Note',
    state_claim_form: 'State Claim Form',
    wage_statement: 'Wage Statement',
    witness_statement: 'Witness Statement'
  };
  return labels[type];
}

export function getConfidenceColor(confidence: ConfidenceLevel): string {
  const colors: Record<ConfidenceLevel, string> = {
    high: 'bg-success/10 text-success border-success/20',
    medium: 'bg-warning/10 text-warning-foreground border-warning/20',
    low: 'bg-destructive/10 text-destructive border-destructive/20',
    unverified: 'bg-muted text-muted-foreground border-border'
  };
  return colors[confidence];
}

export function getProcessingStateLabel(state: ProcessingState): string {
  const labels: Record<ProcessingState, string> = {
    pending: 'Pending',
    processing: 'Processing...',
    completed: 'Processed',
    failed: 'Failed',
    needs_review: 'Needs Review'
  };
  return labels[state];
}

export function getReadinessLabel(readiness: ClaimReadiness): string {
  const labels: Record<ClaimReadiness, string> = {
    ready: 'Ready for Review',
    needs_info: 'Needs Information',
    high_risk_gap: 'High-Risk Gap',
    not_ready: 'Not Ready'
  };
  return labels[readiness];
}

export function getReadinessColor(readiness: ClaimReadiness): string {
  const colors: Record<ClaimReadiness, string> = {
    ready: 'bg-success/10 text-success border-success/20',
    needs_info: 'bg-warning/10 text-warning-foreground border-warning/20',
    high_risk_gap: 'bg-destructive/10 text-destructive border-destructive/20',
    not_ready: 'bg-muted text-muted-foreground border-border'
  };
  return colors[readiness];
}

export function getOutcomeLabel(outcome: ClaimOutcome): string {
  const labels: Record<ClaimOutcome, string> = {
    pending_review: 'Pending Review',
    approved_for_export: 'Approved for Export',
    manual_followup: 'Manual Follow-up'
  };
  return labels[outcome];
}

export function getOutcomeColor(outcome: ClaimOutcome): string {
  const colors: Record<ClaimOutcome, string> = {
    pending_review: 'bg-primary/10 text-primary border-primary/20',
    approved_for_export: 'bg-success/10 text-success border-success/20',
    manual_followup: 'bg-warning/10 text-warning-foreground border-warning/20'
  };
  return colors[outcome];
}

export function getFollowupStatusLabel(status: FollowupTaskStatus): string {
  const labels: Record<FollowupTaskStatus, string> = {
    open: 'Open',
    in_progress: 'In Progress',
    completed: 'Completed'
  };
  return labels[status];
}

export function getFollowupStatusColor(status: FollowupTaskStatus): string {
  const colors: Record<FollowupTaskStatus, string> = {
    open: 'bg-warning/10 text-warning-foreground border-warning/20',
    in_progress: 'bg-primary/10 text-primary border-primary/20',
    completed: 'bg-success/10 text-success border-success/20'
  };
  return colors[status];
}

export function getExportArtifactLabel(type: ExportArtifactType): string {
  const labels: Record<ExportArtifactType, string> = {
    pdf_brief: 'PDF Brief',
    claim_note: 'Claim Note',
    structured_data: 'Structured Data'
  };
  return labels[type];
}

export function getOpenIssues(claim: ClaimCase): ClaimIssue[] {
  return claim.issues.filter((issue) => issue.status === 'open');
}

export function getHighSeverityOpenIssues(claim: ClaimCase): ClaimIssue[] {
  return getOpenIssues(claim).filter((issue) => issue.severity === 'high');
}

export function getConfidenceSummary(claim: ClaimCase) {
  return {
    high: claim.extractedFields.filter((field) => field.confidence === 'high').length,
    medium: claim.extractedFields.filter((field) => field.confidence === 'medium').length,
    risky: claim.extractedFields.filter(
      (field) => field.confidence === 'low' || field.confidence === 'unverified',
    ).length,
  };
}

export function getOpenFollowupTasks(claim: ClaimCase): FollowupTask[] {
  return claim.followupTasks.filter((task) => task.status !== 'completed');
}

export function getNextBestAction(claim: ClaimCase, step: WorkflowStep) {
  const openIssues = getOpenIssues(claim);
  const highSeverityOpenIssues = getHighSeverityOpenIssues(claim);
  const openTasks = getOpenFollowupTasks(claim);

  if (claim.outcome === 'approved_for_export' && claim.exportArtifacts.length === 0) {
    return {
      title: 'Export the approved brief',
      detail: 'The claim packet is approved and ready to be shared as a PDF brief, claim note, or structured output.',
      tone: 'ready' as const,
    };
  }

  if (claim.caseType === 'failure' || !claim.brief) {
    return {
      title: openTasks.length > 0 ? 'Advance manual follow-up' : 'Create a manual follow-up plan',
      detail: openTasks.length > 0
        ? `${openTasks.length} follow-up task${openTasks.length === 1 ? '' : 's'} should be assigned and tracked before rerunning extraction.`
        : 'Critical claim facts are missing. Route the file into manual follow-up instead of forcing a draft brief.',
      tone: 'critical' as const,
    };
  }

  if (highSeverityOpenIssues.length > 0) {
    return {
      title: 'Resolve high-impact blockers',
      detail: `${highSeverityOpenIssues.length} high-impact issue${highSeverityOpenIssues.length === 1 ? '' : 's'} should be addressed before approval.`,
      tone: 'critical' as const,
    };
  }

  if (openIssues.length > 0) {
    return {
      title: 'Triage remaining issues',
      detail: `${openIssues.length} issue${openIssues.length === 1 ? '' : 's'} remain open. Decide whether to resolve, dismiss, or request follow-up.`,
      tone: 'warning' as const,
    };
  }

  switch (step) {
    case 'intake':
      return {
        title: 'Review processed packet quality',
        detail: 'Confirm the document mix and extraction quality before moving into field validation.',
        tone: 'ready' as const,
      };
    case 'extraction':
      return {
        title: 'Validate extracted facts',
        detail: 'Use source-linked fields to confirm the core claim facts are decision-ready.',
        tone: 'ready' as const,
      };
    case 'issues':
      return {
        title: 'Proceed to draft brief',
        detail: 'No blocking issues remain. The packet is ready for the adjuster-facing summary.',
        tone: 'ready' as const,
      };
    case 'brief':
      return {
        title: 'Finalize the adjuster brief',
        detail: 'Make any edits needed, then route the draft into human review.',
        tone: 'ready' as const,
      };
    case 'review':
      return {
        title: 'Approve or route for follow-up',
        detail: 'The adjuster should either approve this packet for export or send it into follow-up with notes.',
        tone: 'ready' as const,
      };
    case 'audit':
      return {
        title: 'Use the audit trail as the handoff artifact',
        detail: 'This screen should prove every material action and next step for the claim.',
        tone: 'ready' as const,
      };
  }
}

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}
