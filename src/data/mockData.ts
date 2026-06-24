import type {
  CreditApplication, FraudAlert, ModelMetrics, DashboardKPIs,
  AuditLog, ModelRegistry, Transaction, User, RocDataPoint, ChartDataPoint
} from '../types';

// ── Seeded pseudo-random helpers ──────────────────────────────────────────────
const seed = (n: number) => {
  let s = n;
  return () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 0xffffffff; };
};

const rng = seed(42);
const rand = (min: number, max: number) => min + rng() * (max - min);
const randInt = (min: number, max: number) => Math.floor(rand(min, max + 1));
const pick = <T>(arr: T[]): T => arr[randInt(0, arr.length - 1)];

// ── Static reference data ─────────────────────────────────────────────────────
const FIRST_NAMES = ['James','Maria','David','Sarah','Michael','Jennifer','Robert','Lisa',
  'William','Patricia','John','Barbara','Richard','Susan','Joseph','Jessica','Thomas','Karen',
  'Charles','Nancy','Christopher','Betty','Daniel','Helen','Matthew','Sandra','Anthony','Donna',
  'Mark','Carol','Donald','Ruth','Steven','Sharon','Paul','Michelle','Andrew','Laura','Joshua',
  'Sarah','Kenneth','Kimberly','Kevin','Deborah','Brian','Dorothy','George','Lisa','Timothy','Nancy'];

const LAST_NAMES = ['Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis',
  'Rodriguez','Martinez','Hernandez','Lopez','Gonzalez','Wilson','Anderson','Thomas','Taylor',
  'Moore','Jackson','Martin','Lee','Perez','Thompson','White','Harris','Sanchez','Clark',
  'Ramirez','Lewis','Robinson','Walker','Young','Allen','King','Wright','Scott','Torres',
  'Nguyen','Hill','Flores','Green','Adams','Nelson','Baker','Hall','Rivera','Campbell','Mitchell'];

const EMPLOYMENT = ['Full-time','Part-time','Self-employed','Unemployed','Retired','Contract'];
const LOCATIONS = ['New York','Los Angeles','Chicago','Houston','Phoenix','Philadelphia',
  'San Antonio','San Diego','Dallas','San Jose','Austin','Jacksonville','Fort Worth','Columbus',
  'Charlotte','Indianapolis','San Francisco','Seattle','Denver','Nashville','London','Toronto'];
const DEVICES = ['iPhone 15 Pro','Samsung Galaxy S24','MacBook Pro','Windows Laptop',
  'iPad Pro','Android Tablet','Chrome Browser','Firefox Browser'];
const MERCHANTS = ['Amazon','Walmart','Target','Costco','Home Depot','Best Buy','Apple Store',
  'Starbucks','McDonald\'s','Uber','Lyft','Netflix','Spotify','Steam','PayPal','Venmo'];
const CATEGORIES = ['Electronics','Groceries','Dining','Entertainment','Travel','Healthcare',
  'Retail','Utilities','Insurance','Education','Fuel','Clothing'];
const FLAGS_POOL = ['Transaction spike detected','Unusual location','New device login',
  'Large purchase amount','Velocity fraud pattern','Night-time transaction','International IP',
  'Multiple card declined attempts','Card-not-present','Account takeover indicator',
  'Synthetic identity signal','Mule account pattern'];

// ── Score → category/recommendation helpers ───────────────────────────────────
const getCategory = (score: number) =>
  score > 750 ? 'LOW_RISK' : score >= 650 ? 'MEDIUM_RISK' : 'HIGH_RISK';
const getRecommendation = (score: number) =>
  score > 750 ? 'Approve' : score >= 650 ? 'Manual Review' : 'Reject';
const getAppStatus = (rec: string) =>
  rec === 'Approve' ? 'Approved' : rec === 'Reject' ? 'Rejected' : 'Under Review';

// ── SHAP factory ──────────────────────────────────────────────────────────────
const buildShap = (app: Partial<CreditApplication>) => [
  { feature: 'Credit Utilization', impact: Number(((app.creditUtilization! - 30) * 0.6).toFixed(1)), direction: app.creditUtilization! > 50 ? 'negative' : 'positive' as const, description: `Utilization at ${app.creditUtilization}% vs. optimal ≤30%` },
  { feature: 'Payment History',    impact: Number(((app.paymentHistory! - 70) * 0.4).toFixed(1)),  direction: app.paymentHistory! > 70 ? 'positive' : 'negative' as const, description: `On-time rate ${app.paymentHistory}%` },
  { feature: 'Delinquency Count',  impact: Number((app.delinquencyCount! * -4.5).toFixed(1)),       direction: app.delinquencyCount! === 0 ? 'positive' : 'negative' as const, description: `${app.delinquencyCount} missed payments in history` },
  { feature: 'Debt-to-Income',     impact: Number(((app.debtToIncomeRatio! - 35) * -0.5).toFixed(1)), direction: app.debtToIncomeRatio! < 35 ? 'positive' : 'negative' as const, description: `DTI ratio ${app.debtToIncomeRatio}%` },
  { feature: 'Credit Age',         impact: Number(((app.creditAge! - 3) * 1.2).toFixed(1)),          direction: app.creditAge! > 3 ? 'positive' : 'negative' as const, description: `${app.creditAge} years credit history` },
  { feature: 'Income Level',       impact: Number(((app.income! - 50000) / 8000).toFixed(1)),        direction: app.income! > 50000 ? 'positive' : 'negative' as const, description: `Annual income $${(app.income!).toLocaleString()}` },
];

// ── Generate credit applications ──────────────────────────────────────────────
export const generateApplications = (count = 200): CreditApplication[] => {
  const apps: CreditApplication[] = [];


  for (let i = 0; i < count; i++) {
    const score = randInt(300, 850);
    const income = randInt(20000, 250000);
    const app: CreditApplication = {
      id: `APP-${String(i + 1001).padStart(6,'0')}`,
      customerId: `CUST-${String(randInt(10000,99999))}`,
      customerName: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
      age: randInt(18, 78),
      income,
      employmentStatus: pick(EMPLOYMENT),
      creditUtilization: randInt(2, 98),
      existingLoans: randInt(0, 8),
      debtToIncomeRatio: randInt(5, 75),
      creditAccounts: randInt(1, 15),
      paymentHistory: randInt(30, 100),
      delinquencyCount: randInt(0, 12),
      creditAge: randInt(0, 30),
      avgMonthlySpend: randInt(500, 15000),
      transactionFrequency: randInt(5, 120),
      creditScore: score,
      probabilityOfDefault: Math.max(0.01, Math.min(0.99, (850 - score) / 600 + (rng() - 0.5) * 0.1)),
      riskCategory: getCategory(score) as CreditApplication['riskCategory'],
      recommendation: getRecommendation(score) as CreditApplication['recommendation'],
      submittedAt: `2024-${String(randInt(1,12)).padStart(2,'0')}-${String(randInt(1,28)).padStart(2,'0')} ${String(randInt(8,18)).padStart(2,'0')}:${String(randInt(0,59)).padStart(2,'0')}`,
      status: getAppStatus(getRecommendation(score)) as CreditApplication['status'],
      shapFactors: [],
    };
    app.shapFactors = buildShap(app) as CreditApplication['shapFactors'];
    apps.push(app);
  }
  return apps;
};

// ── Generate fraud alerts ─────────────────────────────────────────────────────
export const generateFraudAlerts = (count = 80): FraudAlert[] => {
  const alerts: FraudAlert[] = [];
  const fraudStatuses = ['Open','Investigating','Resolved','False Positive'] as const;

  for (let i = 0; i < count; i++) {
    const fraudScore = randInt(0, 100);
    const label = fraudScore >= 75 ? 'High Fraud Risk' : fraudScore >= 40 ? 'Suspicious' : 'Normal';
    const flagCount = randInt(1, 4);
    const shuffled = [...FLAGS_POOL].sort(() => rng() - 0.5);
    alerts.push({
      id: `FRAUD-${String(i + 2001).padStart(6,'0')}`,
      transactionId: `TXN-${String(randInt(100000, 999999))}`,
      customerId: `CUST-${String(randInt(10000,99999))}`,
      customerName: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
      amount: Number(rand(50, 25000).toFixed(2)),
      fraudScore,
      label,
      location: pick(LOCATIONS),
      deviceType: pick(DEVICES),
      timestamp: `2024-${String(randInt(1,12)).padStart(2,'0')}-${String(randInt(1,28)).padStart(2,'0')} ${String(randInt(0,23)).padStart(2,'0')}:${String(randInt(0,59)).padStart(2,'0')}`,
      flags: shuffled.slice(0, flagCount),
      status: pick([...fraudStatuses]),
    });
  }
  return alerts;
};

// ── Generate transactions ─────────────────────────────────────────────────────
export const generateTransactions = (count = 150): Transaction[] => {
  const txns: Transaction[] = [];
  for (let i = 0; i < count; i++) {
    const fraudScore = randInt(0, 100);
    txns.push({
      id: `TXN-${String(i + 5000).padStart(6,'0')}`,
      customerId: `CUST-${String(randInt(10000,99999))}`,
      amount: Number(rand(10, 8000).toFixed(2)),
      merchant: pick(MERCHANTS),
      category: pick(CATEGORIES),
      location: pick(LOCATIONS),
      timestamp: `2024-${String(randInt(1,12)).padStart(2,'0')}-${String(randInt(1,28)).padStart(2,'0')} ${String(randInt(0,23)).padStart(2,'0')}:${String(randInt(0,59)).padStart(2,'0')}`,
      isAnomalous: fraudScore > 70,
      fraudScore,
    });
  }
  return txns;
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const USERS: User[] = [
  { id:'USR-001', name:'Alexandra Chen', email:'a.chen@creditiq.com', role:'Admin', avatar:'AC', lastLogin:'2024-12-15 09:32:11', department:'Technology', status:'Active' },
  { id:'USR-002', name:'Marcus Williams', email:'m.williams@creditiq.com', role:'Risk Manager', avatar:'MW', lastLogin:'2024-12-15 08:15:44', department:'Risk Management', status:'Active' },
  { id:'USR-003', name:'Priya Sharma', email:'p.sharma@creditiq.com', role:'Analyst', avatar:'PS', lastLogin:'2024-12-14 17:22:09', department:'Credit Analytics', status:'Active' },
  { id:'USR-004', name:'James Rodriguez', email:'j.rodriguez@creditiq.com', role:'Analyst', avatar:'JR', lastLogin:'2024-12-14 14:55:30', department:'Fraud Analytics', status:'Active' },
  { id:'USR-005', name:'Emily Thompson', email:'e.thompson@creditiq.com', role:'Risk Manager', avatar:'ET', lastLogin:'2024-12-13 11:08:20', department:'Credit Risk', status:'Active' },
  { id:'USR-006', name:'David Kim', email:'d.kim@creditiq.com', role:'Analyst', avatar:'DK', lastLogin:'2024-12-12 16:40:55', department:'Data Science', status:'Inactive' },
  { id:'USR-007', name:'Sophie Laurent', email:'s.laurent@creditiq.com', role:'Analyst', avatar:'SL', lastLogin:'2024-12-11 10:22:18', department:'Credit Analytics', status:'Active' },
  { id:'USR-008', name:'Omar Hassan', email:'o.hassan@creditiq.com', role:'Risk Manager', avatar:'OH', lastLogin:'2024-12-10 15:35:42', department:'Compliance', status:'Suspended' },
];

// ── Dashboard KPIs ────────────────────────────────────────────────────────────
export const DASHBOARD_KPIS: DashboardKPIs = {
  totalApplications: 104827,
  approved: 67442,
  rejected: 21095,
  underReview: 16290,
  fraudAlerts: 3847,
  avgCreditScore: 687,
  approvalRate: 64.3,
  fraudRate: 3.67,
  totalPortfolioValue: 2847650000,
  defaultRate: 4.2,
};

// ── Model metrics ─────────────────────────────────────────────────────────────
export const MODEL_METRICS: ModelMetrics[] = [
  {
    name: 'XGBoost Credit Risk',
    version: 'v3.2.1',
    rocAuc: 0.934,
    ksStatistic: 0.612,
    precision: 0.891,
    recall: 0.873,
    f1Score: 0.882,
    trainedOn: '2024-11-01',
    datasetSize: 100000,
    status: 'Active',
    confusionMatrix: [[58420,3102],[4218,34260]],
  },
  {
    name: 'Logistic Regression Baseline',
    version: 'v1.8.0',
    rocAuc: 0.847,
    ksStatistic: 0.521,
    precision: 0.812,
    recall: 0.798,
    f1Score: 0.805,
    trainedOn: '2024-09-15',
    datasetSize: 100000,
    status: 'Shadow',
    confusionMatrix: [[55890,5632],[7122,31356]],
  },
  {
    name: 'Isolation Forest Fraud',
    version: 'v2.1.0',
    rocAuc: 0.921,
    ksStatistic: 0.584,
    precision: 0.876,
    recall: 0.844,
    f1Score: 0.860,
    trainedOn: '2024-10-20',
    datasetSize: 50000,
    status: 'Active',
    confusionMatrix: [[44820,1680],[2430,41070]],
  },
];

// ── Model registry ────────────────────────────────────────────────────────────
export const MODEL_REGISTRY: ModelRegistry[] = [
  {
    id: 'MDL-001',
    modelName: 'XGBoost Credit Risk Scorer',
    version: 'v3.2.1',
    purpose: 'Primary credit risk prediction and probability of default estimation',
    trainingDate: '2024-11-01',
    deploymentDate: '2024-11-15',
    datasetUsed: 'CreditIQ_Training_Dataset_Q4_2024.parquet',
    datasetSize: 100000,
    hyperparameters: { n_estimators: 500, max_depth: 6, learning_rate: 0.05, subsample: 0.8, colsample_bytree: 0.8, reg_alpha: 0.1, reg_lambda: 1.0, scale_pos_weight: 3.2 },
    validationMetrics: { roc_auc: 0.934, precision: 0.891, recall: 0.873, f1: 0.882, ks_statistic: 0.612, gini: 0.868 },
    status: 'Active',
    governanceApprover: 'Marcus Williams',
  },
  {
    id: 'MDL-002',
    modelName: 'Logistic Regression Baseline',
    version: 'v1.8.0',
    purpose: 'Regulatory baseline model and challenger model for champion-challenger testing',
    trainingDate: '2024-09-15',
    deploymentDate: '2024-10-01',
    datasetUsed: 'CreditIQ_Training_Dataset_Q3_2024.parquet',
    datasetSize: 100000,
    hyperparameters: { C: 1.0, penalty: 'l2', solver: 'lbfgs', max_iter: 1000, class_weight: 'balanced' },
    validationMetrics: { roc_auc: 0.847, precision: 0.812, recall: 0.798, f1: 0.805, ks_statistic: 0.521, gini: 0.694 },
    status: 'Shadow',
    governanceApprover: 'Emily Thompson',
  },
  {
    id: 'MDL-003',
    modelName: 'Isolation Forest Fraud Detector',
    version: 'v2.1.0',
    purpose: 'Real-time anomaly detection for fraudulent transactions',
    trainingDate: '2024-10-20',
    deploymentDate: '2024-11-01',
    datasetUsed: 'FraudDetection_Training_Dataset_Q4_2024.parquet',
    datasetSize: 50000,
    hyperparameters: { n_estimators: 200, contamination: 0.05, max_samples: 'auto', bootstrap: false, random_state: 42 },
    validationMetrics: { roc_auc: 0.921, precision: 0.876, recall: 0.844, f1: 0.860, ks_statistic: 0.584, gini: 0.842 },
    status: 'Active',
    governanceApprover: 'Marcus Williams',
  },
];

// ── Audit logs ────────────────────────────────────────────────────────────────
export const AUDIT_LOGS: AuditLog[] = [
  { id:'AUD-001', action:'Model Deployed',         user:'Alexandra Chen',  role:'Admin',        timestamp:'2024-12-15 09:12:33', entityType:'Model',       entityId:'MDL-001', details:'XGBoost v3.2.1 promoted to production', ipAddress:'192.168.1.101' },
  { id:'AUD-002', action:'Application Approved',   user:'Marcus Williams', role:'Risk Manager', timestamp:'2024-12-15 08:45:12', entityType:'Application', entityId:'APP-001042', details:'Manual override — borderline approval', ipAddress:'192.168.1.102' },
  { id:'AUD-003', action:'Fraud Alert Escalated',  user:'Priya Sharma',    role:'Analyst',      timestamp:'2024-12-15 08:22:55', entityType:'FraudAlert',  entityId:'FRAUD-002031', details:'Escalated to Risk Manager for review', ipAddress:'192.168.1.103' },
  { id:'AUD-004', action:'User Created',           user:'Alexandra Chen',  role:'Admin',        timestamp:'2024-12-14 17:10:09', entityType:'User',        entityId:'USR-008', details:'New Risk Manager account created', ipAddress:'192.168.1.101' },
  { id:'AUD-005', action:'Model Threshold Changed',user:'Marcus Williams', role:'Risk Manager', timestamp:'2024-12-14 14:33:22', entityType:'Model',       entityId:'MDL-001', details:'Decision threshold updated 0.5→0.45', ipAddress:'192.168.1.102' },
  { id:'AUD-006', action:'Report Generated',       user:'Emily Thompson',  role:'Risk Manager', timestamp:'2024-12-14 11:15:44', entityType:'Report',      entityId:'RPT-0044', details:'Monthly governance report exported', ipAddress:'192.168.1.105' },
  { id:'AUD-007', action:'Fraud Alert Resolved',   user:'James Rodriguez', role:'Analyst',      timestamp:'2024-12-14 10:02:17', entityType:'FraudAlert',  entityId:'FRAUD-002018', details:'Confirmed legitimate transaction', ipAddress:'192.168.1.104' },
  { id:'AUD-008', action:'Application Rejected',   user:'Marcus Williams', role:'Risk Manager', timestamp:'2024-12-13 16:58:31', entityType:'Application', entityId:'APP-001078', details:'High-risk profile — multiple delinquencies', ipAddress:'192.168.1.102' },
  { id:'AUD-009', action:'Login',                  user:'Priya Sharma',    role:'Analyst',      timestamp:'2024-12-13 09:00:44', entityType:'Session',     entityId:'SES-9901', details:'Successful authentication', ipAddress:'192.168.1.103' },
  { id:'AUD-010', action:'Dataset Uploaded',       user:'Alexandra Chen',  role:'Admin',        timestamp:'2024-12-12 15:22:07', entityType:'Dataset',     entityId:'DS-Q4-2024', details:'Q4 training dataset validated and ingested', ipAddress:'192.168.1.101' },
  { id:'AUD-011', action:'SMOTE Applied',          user:'Alexandra Chen',  role:'Admin',        timestamp:'2024-12-12 15:45:30', entityType:'Dataset',     entityId:'DS-Q4-2024', details:'Class balancing — minority class 22%→50%', ipAddress:'192.168.1.101' },
  { id:'AUD-012', action:'User Suspended',         user:'Alexandra Chen',  role:'Admin',        timestamp:'2024-12-11 14:12:55', entityType:'User',        entityId:'USR-008', details:'Account suspended pending compliance review', ipAddress:'192.168.1.101' },
];

// ── Chart data ─────────────────────────────────────────────────────────────────
export const SCORE_DISTRIBUTION: ChartDataPoint[] = [
  { name:'300-349', value:1240, fill:'#dc2626' },
  { name:'350-399', value:2180, fill:'#ef4444' },
  { name:'400-449', value:3920, fill:'#f97316' },
  { name:'450-499', value:5640, fill:'#f97316' },
  { name:'500-549', value:8430, fill:'#eab308' },
  { name:'550-599', value:11250, fill:'#eab308' },
  { name:'600-649', value:14780, fill:'#84cc16' },
  { name:'650-699', value:17320, fill:'#22c55e' },
  { name:'700-749', value:19840, fill:'#10b981' },
  { name:'750-799', value:13420, fill:'#06b6d4' },
  { name:'800-849', value:6803, fill:'#3b82f6' },
  { name:'850',     value:1204, fill:'#6366f1' },
];

export const RISK_BAND_DATA: ChartDataPoint[] = [
  { name:'Low Risk', value:41267, fill:'#10b981' },
  { name:'Medium Risk', value:35103, fill:'#f59e0b' },
  { name:'High Risk', value:28457, fill:'#ef4444' },
];

export const MONTHLY_DEFAULT_DATA: ChartDataPoint[] = [
  { name:'Jan', predicted:4.8, actual:4.6, applications:7820 },
  { name:'Feb', predicted:4.5, actual:4.3, applications:8140 },
  { name:'Mar', predicted:4.2, actual:4.1, applications:8900 },
  { name:'Apr', predicted:4.0, actual:3.9, applications:9230 },
  { name:'May', predicted:4.3, actual:4.4, applications:8780 },
  { name:'Jun', predicted:4.6, actual:4.7, applications:9120 },
  { name:'Jul', predicted:4.4, actual:4.2, applications:9540 },
  { name:'Aug', predicted:4.1, actual:3.8, applications:10230 },
  { name:'Sep', predicted:3.9, actual:4.0, applications:9870 },
  { name:'Oct', predicted:4.2, actual:4.3, applications:10540 },
  { name:'Nov', predicted:4.5, actual:4.4, applications:10980 },
  { name:'Dec', predicted:4.3, actual:null as any, applications:11450 },
];

export const FRAUD_TREND_DATA: ChartDataPoint[] = [
  { name:'Jan', alerts:210, resolved:188, amount:342000 },
  { name:'Feb', alerts:245, resolved:221, amount:398000 },
  { name:'Mar', alerts:198, resolved:175, amount:287000 },
  { name:'Apr', alerts:312, resolved:289, amount:521000 },
  { name:'May', alerts:278, resolved:254, amount:445000 },
  { name:'Jun', alerts:334, resolved:308, amount:587000 },
  { name:'Jul', alerts:289, resolved:261, amount:463000 },
  { name:'Aug', alerts:356, resolved:324, amount:612000 },
  { name:'Sep', alerts:423, resolved:389, amount:734000 },
  { name:'Oct', alerts:387, resolved:350, amount:671000 },
  { name:'Nov', alerts:412, resolved:374, amount:698000 },
  { name:'Dec', alerts:403, resolved:0, amount:689000 },
];

export const FEATURE_IMPORTANCE: ChartDataPoint[] = [
  { name:'Payment History',     value:0.234, fill:'#3b82f6' },
  { name:'Credit Utilization',  value:0.198, fill:'#6366f1' },
  { name:'Credit Age',          value:0.156, fill:'#8b5cf6' },
  { name:'Delinquency Count',   value:0.142, fill:'#a855f7' },
  { name:'Debt-to-Income',      value:0.118, fill:'#ec4899' },
  { name:'Income Level',        value:0.087, fill:'#f43f5e' },
  { name:'Credit Accounts',     value:0.065, fill:'#ef4444' },
];

export const SMOTE_BEFORE: ChartDataPoint[] = [
  { name:'Non-Default (0)', value:87420, fill:'#3b82f6' },
  { name:'Default (1)',     value:12580, fill:'#ef4444' },
];

export const SMOTE_AFTER: ChartDataPoint[] = [
  { name:'Non-Default (0)', value:87420, fill:'#3b82f6' },
  { name:'Default (1)',     value:87420, fill:'#10b981' },
];

// ROC curve data (XGBoost)
export const ROC_CURVE_DATA: RocDataPoint[] = Array.from({ length: 50 }, (_, i) => {
  const t = i / 49;
  return { fpr: t, tpr: Math.min(1, t + (1 - t) * 0.934 * (1 - Math.exp(-5 * t))) };
});

// Precision-Recall curve data
export const PR_CURVE_DATA: ChartDataPoint[] = Array.from({ length: 50 }, (_, i) => {
  const recall = i / 49;
  return { name: recall.toFixed(2), precision: Math.max(0.5, 0.95 - recall * 0.45 + Math.sin(recall * Math.PI) * 0.05), recall };
});

export const APPLICATIONS = generateApplications(200);
export const FRAUD_ALERTS = generateFraudAlerts(80);
export const TRANSACTIONS = generateTransactions(150);
