export interface EcosystemSector {
  number: string;
  title: string;
  summary: string;
  highlights: string[];
}

export interface VisionMissionData {
  visionHeadline: string;
  visionStatement: string;
  visionPillars: string[];
  missionHeadline: string;
  missionStatement: string;
  missionPillars: string[];
}

export interface ProServiceItem {
  number: string;
  title: string;
  scope: string;
}

export type VerticalCategory =
  | 'Retail & Supply'
  | 'Payments & Tech'
  | 'Property & Gold'
  | 'Travel & Logistics';

export type VisualStyle = 'isometric-3d' | 'editorial-photo';

export interface BusinessVertical {
  id: string;
  code: string;
  name: string;
  category: VerticalCategory;
  tagline: string;
  description: string;
  stockistBenefit: string;
  superStockistBenefit: string;
  status?: 'Active Network' | 'Upcoming Project';
  offerings: string[];
  highlightNote: string;
  imageUrl: string;
  imageAlt: string;
  visualStyle: VisualStyle;
}

export interface WorkflowStep {
  step: string;
  title: string;
  description: string;
}

export interface RoleDetail {
  id: 'super-stockist' | 'stockist' | 'sales-manager';
  title: string;
  subtitle: string;
  benefitHeadline: string;
  responsibilities: string[];
}

export interface BranchRegion {
  id: string;
  name: string;
  country: 'India' | 'UAE';
  hubRole: string;
  coverageNote: string;
  x: number;
  y: number;
}
