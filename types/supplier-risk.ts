export type RiskLevel = "Low" | "Medium" | "High" | "Critical";

export type IssueStatus = "Open" | "Contained" | "In Progress" | "Closed";

export type SupplierIssue = {
  id: string;
  supplier: string;
  partNumber: string;
  issueType: string;
  riskLevel: RiskLevel;
  status: IssueStatus;
  owner: string;
  dueDate: string;
  daysDelayed: number;
  partsAtRisk: number;
};

export type IssueFormValues = {
  supplier: string;
  partNumber: string;
  issueType: string;
  riskLevel: RiskLevel;
  status: IssueStatus;
  owner: string;
  dueDate: string;
  partsAtRisk: string;
};
