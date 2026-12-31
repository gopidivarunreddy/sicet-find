export type ThemeMode = 'midnight' | 'light';

export type UserRole = 'student' | 'faculty' | 'admin';

export type ItemType = 'lost' | 'found';

export type ItemStatus = 'lost' | 'found' | 'claimed' | 'recovered';

export type ModerationStatus = 'approved' | 'pending_review' | 'flagged' | 'removed';

export type ItemCategory =
  | 'ID Cards'
  | 'Lab Records & Notes'
  | 'Calculators'
  | 'Chargers & Electronics'
  | 'Bags & Bottles'
  | 'Other';

export type CampusZone =
  | 'Main Block'
  | 'Admin Block'
  | 'CSE / IT Block'
  | 'Central Library'
  | 'Canteen & Food Court'
  | 'Auditorium / Seminar Hall'
  | 'Sports Ground'
  | 'Bus Bay / Main Gate'
  | 'Hostels';

export type RecoveryStage =
  | 'reported'
  | 'matched'
  | 'claim_submitted'
  | 'otp_verified'
  | 'recovered';

export type SyncState = 'synced' | 'pending_sync';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  rollNumber: string;
  department: string;
  yearOrDesignation?: string;
  phone?: string;
  preferredTheme: ThemeMode;
  emailVerified: boolean;
  createdAt: string;
  demoAccount?: boolean;
}

export interface ItemReport {
  id: string;
  type: ItemType;
  title: string;
  category: ItemCategory;
  description: string;
  campusZone: CampusZone;
  locationDetail?: string;
  dateOccurred: string;
  createdAt: string;
  updatedAt: string;
  status: ItemStatus;
  moderationStatus: ModerationStatus;
  featured?: boolean;
  urgent?: boolean;
  anonymous?: boolean;
  reporterId: string;
  reporterName: string;
  reporterRollNumber?: string;
  reporterDepartment?: string;
  extractedRollNumber?: string;
  extractedName?: string;
  privacySensitive?: boolean;
  photoDataUrl?: string;
  verificationQuestion?: string;
  verificationHint?: string;
  syncState: SyncState;
  recoveredAt?: string;
  recoveredClaimId?: string;
}

export interface ClaimRecord {
  id: string;
  itemId: string;
  itemTitle: string;
  itemType: ItemType;
  itemCategory: ItemCategory;
  campusZone: CampusZone;
  matchedCounterpartId?: string;
  claimantId: string;
  claimantName: string;
  claimantRollNumber: string;
  claimantDepartment?: string;
  finderId: string;
  finderName: string;
  verificationAnswer: string;
  additionalNotes?: string;
  status: 'pending' | 'approved' | 'rejected' | 'recovered';
  handoverOtp: string;
  otpVerifiedAt?: string;
  createdAt: string;
  updatedAt: string;
  syncState: SyncState;
}

export interface MatchBreakdown {
  category: number;
  keywords: number;
  zone: number;
  dateProximity: number;
  rollNumberMatch: boolean;
}

export interface SmartMatchResult {
  candidateItem: ItemReport;
  score: number;
  breakdown: MatchBreakdown;
  reasons: string[];
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'match' | 'claim' | 'otp' | 'moderation' | 'sync' | 'recovery';
  relatedItemId?: string;
  read: boolean;
  createdAt: string;
}

export interface AdminLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetType: 'item' | 'claim' | 'user' | 'system';
  targetId: string;
  details: string;
  timestamp: string;
}

export type OutboxActionType =
  | 'create_item'
  | 'submit_claim'
  | 'update_claim_status'
  | 'verify_otp_recovery'
  | 'update_profile';

export interface OutboxAction {
  id: string;
  actionType: OutboxActionType;
  payload: Record<string, unknown>;
  label: string;
  createdAt: string;
  status: 'queued' | 'syncing' | 'failed';
  retryCount: number;
}
