export type AccountStatus = 'Active' | 'At Risk' | 'Pending' | 'Lapsed';
export type Segment = 'Enterprise' | 'Mid-Market' | 'Small Business';
export type Triage = 'High' | 'Medium' | 'Low';
export type PolicyStatus = 'Active' | 'Pending' | 'Expired' | 'Cancelled';
export type LineOfBusiness = 'Property' | 'Casualty' | 'Cyber' | 'Marine' | 'Auto';
export type QueueBucket = 'mine' | 'team' | 'escalated';

export interface Account {
  id: number;
  name: string;
  status: AccountStatus;
  segment: Segment;
  owner: string;
  triage: Triage;
  region: string;
  premium: number;
  healthScore: number;
  lastContact: string;
  email: string;
  broker: string;
  winnability: number;
}

export interface Policy {
  id: number;
  accountId: number;
  policyNo: string;
  lob: LineOfBusiness;
  premium: number;
  status: PolicyStatus;
  effective: string;
  expiration: string;
}

export type PolicyDraft = Omit<Policy, 'id'>;

export interface WorkItem {
  id: number;
  type: string;
  priority: Triage;
  account: string;
  accountId: number;
  due: string;
  bucket: QueueBucket;
}

export interface Goal {
  id: number;
  label: string;
  current: number;
  target: number;
  unit: string;
}

export interface NewsItem {
  id: number;
  title: string;
  source: string;
  publishedAt: string;
}

export interface PerformancePoint {
  id: number;
  accountId: number;
  month: string;
  order: number;
  premium: number;
  lossRatio: number;
}

export interface WinnabilityFactor {
  id: number;
  accountId: number;
  factor: string;
  score: number;
}

export interface ComplianceItem {
  id: number;
  accountId: number;
  item: string;
  status: 'Complete' | 'Pending' | 'Missing' | 'Expired';
}

export interface Recommendation {
  id: number;
  accountId: number;
  text: string;
}

export interface Message {
  id: number;
  accountId: number;
  author: string;
  body: string;
  sentAt: string;
  attachments: string[];
  parentId?: number | null;
}

export type NewMessage = Omit<Message, 'id'>;

export interface Page<T> {
  items: T[];
  total: number;
}

export type Role = 'underwriter' | 'viewer';
