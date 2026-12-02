export type PositionStatus = 'OPEN' | 'FILLED' | 'CANCELLED';
export type DemandStatus = 'OPEN' | 'COMPLETED';
export type SeniorityLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT' | 'MASTER';
export interface RequestedSkill { id: string; name: string }

export interface DemandPosition {
  id: string;
  positionNumber: number;
  roleName: string;
  plannedStartDate: string | null;
  plannedEndDate: string | null;
  allocationPct: number;
  seniorityLevel: SeniorityLevel | null;
  notes: string | null;
  requestedSkills: RequestedSkill[];
  status: PositionStatus;
}

export interface Demand {
  id: string;
  clientId: string;
  clientName: string;
  horizontalNodeId: string;
  horizontalNodeName: string;
  projectId: string | null;
  projectName: string | null;
  requesterName: string | null;
  source: string | null;
  requestDate: string;
  notes: string | null;
  status: DemandStatus;
  deletedAt: string | null;
  deletedByUsername: string | null;
  positions: DemandPosition[];
  createdAt: string;
  updatedAt: string;
}

export interface PositionRequest {
  roleName: string;
  plannedStartDate?: string;
  plannedEndDate?: string;
  allocationPct: number;
  seniorityLevel?: SeniorityLevel;
  notes?: string;
  requestedSkillIds?: string[];
}

export type SuggestionStatus = 'PROPOSED' | 'SHORTLISTED' | 'DECLINED' | 'WITHDRAWN';
export type CandidateDecision = 'PENDING' | 'PM_ACCEPTED' | 'PM_REJECTED';
export type CandidateEventType = 'PROFILE_SENT' | 'PM_FEEDBACK' | 'INTERVIEW_SCHEDULED' |
  'INTERVIEW_FEEDBACK' | 'OFFER_MADE' | 'OFFER_ACCEPTED' | 'OFFER_DECLINED' |
  'START_PLANNED' | 'START_CONFIRMED' | 'PM_ACCEPTED' | 'PM_REJECTED';

export interface TeamCandidate {
  employeeId: string;
  employeeName: string;
  jobTitle: string | null;
  jobProfile: string | null;
  matchingRoleTerms: string[];
  matchedSkills: RequestedSkill[];
  selfAssessedRequestedSkills: RequestedSkill[];
  availablePct: number;
  availabilityDate: string;
  alreadySuggested: boolean;
}

export interface PositionSuggestion {
  id: string;
  positionId: string;
  positionNumber: number;
  roleName: string;
  employeeId: string;
  employeeName: string;
  employeeJobTitle: string | null;
  suggestedByUsername: string;
  note: string;
  status: SuggestionStatus;
  candidateDecision: CandidateDecision;
  decisionNote: string | null;
  decisionByUsername: string | null;
  decisionAt: string | null;
  reviewNote: string | null;
  reviewedByUsername: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface CandidateEvent {
  id: string;
  suggestionId: string;
  eventType: CandidateEventType;
  occurredOn: string;
  note: string | null;
  recordedByUsername: string;
  createdAt: string;
}

export interface SuggestionHrReview {
  id: string;
  suggestionId: string;
  authorUsername: string;
  note: string;
  createdAt: string;
}

export interface PositionStatusHistory {
  id: string;
  previousStatus: PositionStatus;
  newStatus: PositionStatus;
  note: string | null;
  changedByUsername: string;
  changedAt: string;
}

export interface DemandDetailsRequest {
  clientId: string;
  horizontalNodeId: string;
  projectId?: string;
  requesterName?: string;
  source?: string;
  requestDate: string;
  notes?: string;
}

export interface DemandCreateRequest extends DemandDetailsRequest {
  positions: PositionRequest[];
}

export interface DemandPage {
  content: Demand[];
  page: { number: number; size: number; totalElements: number; totalPages: number };
}
