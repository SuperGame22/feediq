export interface PostRow {
  [key: string]: string;
}

export interface AlgorithmSignal {
  signal: string;
  evidence: string;
  impact: 'high' | 'medium' | 'low';
}

export interface TrendingPattern {
  pattern: string;
  description: string;
  performanceImpact: string;
  examples: string[];
}

export interface ContentTypeBreakdown {
  type: string;
  avgReach: string;
  avgEngagement: string;
  recommendation: string;
}

export interface PostingTimeAnalysis {
  bestDays: string[];
  bestHours: string[];
  worstTimes: string[];
  insight: string;
}

export interface HashtagAnalysis {
  topHashtags: string[];
  recommendedStrategy: string;
  insight: string;
}

export interface Finding {
  finding: string;
  why: string;
  dataPoint?: string;
  fix?: string;
}

export interface ContentRecommendation {
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  format: string;
  estimatedImpact: string;
  exampleHook: string;
  bestTimeToPost: string;
  hashtags: string[];
}

export interface WeekPlan {
  week: number;
  focus: string;
  contentIdeas: string[];
  frequency: string;
}

export interface AnalysisResult {
  summary: {
    totalPosts: number;
    avgEngagementRate: string;
    topContentType: string;
    bestPostingTime: string;
    overallHealth: 'excellent' | 'good' | 'needs_improvement' | 'poor';
    healthScore: number;
  };
  algorithmSignals: AlgorithmSignal[];
  trendingPatterns: TrendingPattern[];
  contentTypeBreakdown: ContentTypeBreakdown[];
  postingTimeAnalysis: PostingTimeAnalysis;
  hashtagAnalysis: HashtagAnalysis;
  whatIsWorking: Finding[];
  whatIsNotWorking: Finding[];
  contentRecommendations: ContentRecommendation[];
  thirtyDayPlan: WeekPlan[];
  competitorInsights: string;
  quickWins: string[];
}
