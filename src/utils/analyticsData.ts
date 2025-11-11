export interface SafetyScore {
  overall: number;
  safeBrowsing: number;
  screenTime: number;
  socialMedia: number;
  physicalSafety: number;
  trend: number;
  history: number[];
}

export interface ThreatBlock {
  total: number;
  breakdown: {
    adultContent: number;
    violence: number;
    drugs: number;
    other: number;
  };
  trend: number;
}

export interface Alert {
  id: string;
  timestamp: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  context: string;
  action: string;
  status: 'active' | 'resolved';
}

export interface AIInsight {
  id: string;
  type: 'pattern' | 'improvement' | 'concern' | 'positive' | 'interest';
  title: string;
  description: string;
  explanation: string;
  suggestion: string;
  confidence: number;
  actions: string[];
}

export interface PredictiveAlert {
  id: string;
  type: string;
  confidence: number;
  indicators: string[];
  prediction: string;
  prevention: string;
  actions: string[];
}

export interface RiskScore {
  category: string;
  score: number;
  level: 'low' | 'medium' | 'high';
  factors: string[];
  confidence: 'low' | 'medium' | 'high';
}

export function getMockSafetyScore(): SafetyScore {
  return {
    overall: 94,
    safeBrowsing: 96,
    screenTime: 92,
    socialMedia: 95,
    physicalSafety: 93,
    trend: 3,
    history: [89, 90, 88, 91, 92, 90, 91, 93, 92, 94, 93, 94, 95, 94, 93, 94, 95, 96, 95, 94, 95, 94, 93, 94, 95, 94, 93, 92, 93, 94],
  };
}

export function getMockThreatsBlocked(): ThreatBlock {
  return {
    total: 127,
    breakdown: {
      adultContent: 57,
      violence: 32,
      drugs: 19,
      other: 19,
    },
    trend: -12,
  };
}

export function getMockActiveAlerts(): Alert[] {
  return [
    {
      id: 'alert_1',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      severity: 'high',
      title: 'Concerning Search Detected',
      description: 'Search query about mature content',
      context: 'Homework research on health topics',
      action: 'Reviewed and discussed with child',
      status: 'active',
    },
    {
      id: 'alert_2',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      severity: 'medium',
      title: 'Late Night Device Usage',
      description: 'Device active at 11:30 PM',
      context: 'Checking notifications before bed',
      action: 'Reminder sent, complied immediately',
      status: 'active',
    },
    {
      id: 'alert_3',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      severity: 'medium',
      title: 'Multiple Blocked Attempts',
      description: '3 attempts to access gaming sites during homework',
      context: 'Distraction during study time',
      action: 'Discussed focus strategies',
      status: 'resolved',
    },
  ];
}

export function getMockAIInsights(): AIInsight[] {
  return [
    {
      id: 'insight_1',
      type: 'pattern',
      title: 'Screen Time Pattern Detected',
      description: "Emma's usage spikes 40% on Fridays after school",
      explanation: 'This coincides with no homework on Fridays',
      suggestion: 'Consider setting Friday bonus time as reward for completing weekly chores',
      confidence: 85,
      actions: ['Set Friday Rule', 'Dismiss'],
    },
    {
      id: 'insight_2',
      type: 'improvement',
      title: 'Sleep Schedule Improvement',
      description: 'Bedtime compliance improved 25% this month',
      explanation: "Emma is putting phone down earlier 5 out of 7 nights. New 9 PM limit is working well",
      suggestion: 'Great progress! Consider reinforcing with positive feedback',
      confidence: 92,
      actions: ['Send Praise', 'Dismiss'],
    },
    {
      id: 'insight_3',
      type: 'interest',
      title: 'New Interest Detected',
      description: 'Significant increase in gaming content (Instagram, YouTube)',
      explanation: "+120% gaming-related content vs last month. Emma's friends are discussing new game release",
      suggestion: 'Review game before allowing installation',
      confidence: 78,
      actions: ['Review Game', 'Set Time Limit'],
    },
    {
      id: 'insight_4',
      type: 'positive',
      title: 'Positive Trend',
      description: 'Educational app usage up 35%',
      explanation: 'Khan Academy sessions increased from 2/week to 5/week. Emma is taking initiative with homework',
      suggestion: 'Reward with bonus screen time or praise',
      confidence: 95,
      actions: ['Give Bonus Time', 'Send Praise'],
    },
  ];
}

export function getMockPredictiveAlerts(): PredictiveAlert[] {
  return [
    {
      id: 'pred_1',
      type: 'Social Media Overuse',
      confidence: 78,
      indicators: [
        'TikTok usage increased 15% weekly for 4 weeks',
        'Session frequency up 40%',
        'Screen time approaching daily limits',
      ],
      prediction: 'May exceed healthy limits within 2 weeks',
      prevention: 'Set TikTok-specific limit now to avoid habit formation',
      actions: ['Set TikTok Limit', 'Monitor Closely'],
    },
    {
      id: 'pred_2',
      type: 'Content Drift',
      confidence: 65,
      indicators: [
        'Search queries trending toward mature content',
        'Following accounts with higher age demographics',
        'Increased blocked content attempts',
      ],
      prediction: 'May seek ways to bypass filters',
      prevention: 'Have conversation about online safety',
      actions: ['Strengthen Filters', 'Schedule Talk'],
    },
    {
      id: 'pred_3',
      type: 'Learning Momentum',
      confidence: 82,
      indicators: [
        'Consistent educational app usage',
        'Positive search queries (homework help)',
        'Good screen time balance',
      ],
      prediction: 'Ready for more independence',
      prevention: 'Consider relaxing some restrictions as reward',
      actions: ['Adjust Trust Level', 'Keep Current'],
    },
  ];
}

export function getMockRiskScores(): RiskScore[] {
  return [
    {
      category: 'Cyberbullying Risk',
      score: 12,
      level: 'low',
      factors: [
        'No concerning language detected',
        'Positive peer interactions',
        'Reports issues to parents',
      ],
      confidence: 'high',
    },
    {
      category: 'Inappropriate Content Risk',
      score: 28,
      level: 'low',
      factors: [
        '18 blocked attempts this month',
        'Trending searches toward mature topics',
        'Some peer pressure evident',
      ],
      confidence: 'medium',
    },
    {
      category: 'Privacy Risk',
      score: 45,
      level: 'medium',
      factors: [
        'Location sharing enabled on 2 apps',
        'Public social media profiles',
        'Shares personal info occasionally',
      ],
      confidence: 'high',
    },
    {
      category: 'Stranger Danger',
      score: 15,
      level: 'low',
      factors: [
        'No unknown contacts messaging',
        'Friend list vetted',
        'No suspicious interactions',
      ],
      confidence: 'high',
    },
    {
      category: 'Mental Health Concern',
      score: 22,
      level: 'low',
      factors: [
        'Generally positive sentiment',
        'Healthy social connections',
        'No concerning searches',
      ],
      confidence: 'medium',
    },
  ];
}

export function getMockScreenTimeData() {
  const days = 30;
  const data = [];
  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - (days - i - 1));
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    data.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      total: isWeekend ? 4.5 + Math.random() * 1 : 3 + Math.random() * 1,
      entertainment: isWeekend ? 2.5 + Math.random() * 0.5 : 1.5 + Math.random() * 0.5,
      educational: 0.3 + Math.random() * 0.4,
      social: isWeekend ? 1.2 + Math.random() * 0.3 : 0.8 + Math.random() * 0.3,
    });
  }
  return data;
}

export function getMockAppUsage() {
  return [
    { name: 'YouTube', value: 35, hours: 8.75, color: '#FF0000' },
    { name: 'TikTok', value: 20, hours: 5.0, color: '#000000' },
    { name: 'Minecraft', value: 14, hours: 3.5, color: '#8B4513' },
    { name: 'Instagram', value: 9, hours: 2.25, color: '#E4405F' },
    { name: 'WhatsApp', value: 6, hours: 1.5, color: '#25D366' },
    { name: 'Khan Academy', value: 5, hours: 1.25, color: '#14BF96' },
    { name: 'Other', value: 11, hours: 2.75, color: '#94A3B8' },
  ];
}

export function getMockWeeklyHeatmap() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const data = [];

  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      let intensity = 0;

      if (hour >= 0 && hour < 7) {
        intensity = 0;
      } else if (hour >= 8 && hour < 15) {
        intensity = day < 5 ? 5 : 30;
      } else if (hour >= 15 && hour < 18) {
        intensity = 40 + Math.random() * 20;
      } else if (hour >= 18 && hour < 21) {
        intensity = 70 + Math.random() * 20;
      } else if (hour >= 21 && hour < 22) {
        intensity = 30 + Math.random() * 20;
      } else {
        intensity = 10;
      }

      data.push({
        day: days[day],
        hour,
        intensity: Math.round(intensity),
      });
    }
  }

  return data;
}

export function getPeerComparison() {
  return {
    screenTime: { emma: 3.5, average: 4.5 },
    socialMedia: { emma: 0.75, average: 1.5 },
    gaming: { emma: 1.0, average: 1.5 },
    educational: { emma: 0.5, average: 0.33 },
    entertainment: { emma: 2.0, average: 1.5 },
    blockedAttempts: { emma: 18, average: 35 },
    lateNightUsage: { emma: 2, average: 8 },
    privacyRisks: { emma: 3, average: 12 },
    percentile: 72,
  };
}

export function getHistoricalComparison() {
  return {
    monthOverMonth: {
      screenTime: -12,
      blockedAttempts: -35,
      educationalUsage: 40,
      safetyScore: 5,
    },
    quarterOverQuarter: {
      overallSafety: 8,
      independence: 15,
      riskIncidents: -45,
    },
    milestones: [
      { title: '30 days under screen time limits', achieved: true },
      { title: 'Zero high-risk incidents (90 days)', progress: 47 },
      { title: 'Consistent bedtime compliance', achieved: true },
      { title: 'Proactive educational usage', achieved: true },
    ],
  };
}
