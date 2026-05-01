export interface UserProfile {
  userId: string;
  username: string;
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  themeId: string;
  socialLinks: Record<string, string>;
  cvText?: string;
  cvImproved?: string;
  cvFeedback?: string;
  cvDesign?: 'standard' | 'modern' | 'minimal';
  cvCompanyType?: 'private' | 'public' | 'startup';
  cvTargetRole?: string;
  cvScoreBefore?: number;
  cvProbabilityBefore?: number;
  cvScoreAfter?: number;
  cvProbabilityAfter?: number;
  isPro?: boolean;
  plan?: 'free' | 'pro';
  paymentPhone?: string;
  paymentMethod?: 'mpesa' | 'emola';
  createdAt: any;
  updatedAt: any;
}

export interface LinkCollection {
  id: string;
  title?: string;
  type: 'grid' | 'list' | 'carousel';
  order: number;
  ownerId: string;
}

export interface LinkItem {
  id: string;
  ownerId: string;
  collectionId: string;
  title: string;
  url: string;
  thumbnailUrl?: string;
  iconName?: string;
  isActive: boolean;
  order: number;
  clickCount: number;
}

export interface Theme {
  id: string;
  name: string;
  bg: string;
  text: string;
  cardBg: string;
  cardText: string;
  accent: string;
  font: string;
}
