export type RiskCategory = 'LOW_RISK' | 'MEDIUM_RISK' | 'HIGH_RISK';
export type FraudLabel = 'Normal' | 'Suspicious' | 'High Fraud Risk';
export type RecommendationType = 'Approve' | 'Manual Review' | 'Reject';
export type UserRole = 'Analyst' | 'Risk Manager' | 'Admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  lastLogin: string;
  department: string;
  status: 'Active' | 'Inactive' | 'Suspended';
}

export interface CreditApplication {
  id: string;
  customerId: string;
  customerName: string;
  age: number;
  income: number;
  employmentStatus: string;
  creditUtilization: number;
  existingLoans: number;
  debtToIncomeRatio: number;
  creditAccounts: number;
  paymentHistory: number;
  delinquencyCount: number;
  creditAge: number;
  avgMonthlySpend: number;
  transactionFrequency: number;
  creditScore: number;
  probabilityOfDefault: number;
  riskCategory: RiskCategory;
  recommendation: RecommendationType;
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Under Review';
  shapFactors: ShapFactor[];
}

export interface ShapFactor {
  feature: string;
  impact: number;
  direction: 'positive' | 'negative';
  description: string;
}

export interface FraudAlert {
  id: string;
  transactionId: string;
  customerId: string;
  customerName: string;
  amount: number;
  fraudScore: number;
  label: FraudLabel;
  location: string;
  deviceType: string;
  timestamp: string;
  flags: string[];
  status: 'Open' | 'Investigating' | 'Resolved' | 'False Positive';
}

export interface Transaction {
  id: string;
  customerId: string;
  amount: number;
  merchant: string;
  category: string;
  location: string;
  timestamp: string;
  isAnomalous: boolean;
  fraudScore: number;
}

export interface ModelMetrics {
  name: string;
  version: string;
  rocAuc: number;
  ksStatistic: number;
  precision: number;
  recall: number;
  f1Score: number;
  trainedOn: string;
  datasetSize: number;
  status: 'Active' | 'Shadow' | 'Deprecated';
  confusionMatrix: number[][];
}

export interface DashboardKPIs {
  totalApplications: number;
  approved: number;
  rejected: number;
  underReview: number;
  fraudAlerts: number;
  avgCreditScore: number;
  approvalRate: number;
  fraudRate: number;
  totalPortfolioValue: number;
  defaultRate: number;
}

export interface AuditLog {
  id: string;
  action: string;
  user: string;
  role: UserRole;
  timestamp: string;
  entityType: string;
  entityId: string;
  details: string;
  ipAddress: string;
}

export interface ModelRegistry {
  id: string;
  modelName: string;
  version: string;
  purpose: string;
  trainingDate: string;
  deploymentDate: string;
  datasetUsed: string;
  datasetSize: number;
  hyperparameters: Record<string, string | number | boolean>;
  validationMetrics: Record<string, number>;
  status: 'Active' | 'Shadow' | 'Deprecated';
  governanceApprover: string;
}

export interface ChartDataPoint {
  name: string;
  value?: number;
  [key: string]: string | number | null | undefined;
}

export interface RocDataPoint {
  fpr: number;
  tpr: number;
  threshold?: number;
}
