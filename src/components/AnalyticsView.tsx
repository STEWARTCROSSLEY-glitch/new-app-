import { useState } from 'react';
import { Shield, AlertTriangle, Bell, Calendar, TrendingUp, TrendingDown, Activity, Brain, Target, Download, ChevronRight, CheckCircle, AlertCircle, Info, Zap } from 'lucide-react';
import {
  getMockSafetyScore,
  getMockThreatsBlocked,
  getMockActiveAlerts,
  getMockAIInsights,
  getMockPredictiveAlerts,
  getMockRiskScores,
  getMockScreenTimeData,
  getMockAppUsage,
  getMockWeeklyHeatmap,
  getPeerComparison,
  getHistoricalComparison,
} from '../utils/analyticsData';

export default function AnalyticsView() {
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'insights' | 'reports'>('overview');

  const safetyScore = getMockSafetyScore();
  const threatsBlocked = getMockThreatsBlocked();
  const activeAlerts = getMockActiveAlerts();
  const aiInsights = getMockAIInsights();
  const predictiveAlerts = getMockPredictiveAlerts();
  const riskScores = getMockRiskScores();
  const screenTimeData = getMockScreenTimeData();
  const appUsage = getMockAppUsage();
  const heatmapData = getMockWeeklyHeatmap();
  const peerComparison = getPeerComparison();
  const historicalComparison = getHistoricalComparison();

  function getSafetyColor(score: number) {
    if (score >= 90) return 'text-green-400';
    if (score >= 70) return 'text-yellow-400';
    return 'text-red-400';
  }

  function getSafetyBg(score: number) {
    if (score >= 90) return 'bg-green-500/20 border-green-500/30';
    if (score >= 70) return 'bg-yellow-500/20 border-yellow-500/30';
    return 'bg-red-500/20 border-red-500/30';
  }

  function getRiskColor(level: string) {
    switch (level) {
      case 'low':
        return 'text-green-400';
      case 'medium':
        return 'text-yellow-400';
      case 'high':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  }

  function getInsightIcon(type: string) {
    switch (type) {
      case 'pattern':
        return <Activity className="w-5 h-5" />;
      case 'improvement':
        return <TrendingUp className="w-5 h-5" />;
      case 'concern':
        return <AlertCircle className="w-5 h-5" />;
      case 'positive':
        return <CheckCircle className="w-5 h-5" />;
      case 'interest':
        return <Zap className="w-5 h-5" />;
      default:
        return <Info className="w-5 h-5" />;
    }
  }

  function getInsightColor(type: string) {
    switch (type) {
      case 'pattern':
        return 'text-blue-400 bg-blue-500/10';
      case 'improvement':
        return 'text-green-400 bg-green-500/10';
      case 'concern':
        return 'text-orange-400 bg-orange-500/10';
      case 'positive':
        return 'text-green-400 bg-green-500/10';
      case 'interest':
        return 'text-purple-400 bg-purple-500/10';
      default:
        return 'text-gray-400 bg-gray-500/10';
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Analytics Dashboard</h1>
            <p className="text-gray-400">AI-powered insights and comprehensive reporting</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium transition-colors">
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto">
          <button
            onClick={() => setSelectedTab('overview')}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
              selectedTab === 'overview'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-gray-400 hover:text-white'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setSelectedTab('insights')}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
              selectedTab === 'insights'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-gray-400 hover:text-white'
            }`}
          >
            AI Insights
          </button>
          <button
            onClick={() => setSelectedTab('reports')}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
              selectedTab === 'reports'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-gray-400 hover:text-white'
            }`}
          >
            Reports
          </button>
        </div>

        {selectedTab === 'overview' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div
                className={`p-6 rounded-xl border-2 ${getSafetyBg(safetyScore.overall)} cursor-pointer transition-all hover:scale-105`}
                onClick={() => setExpandedCard(expandedCard === 'safety' ? null : 'safety')}
              >
                <div className="flex items-start justify-between mb-4">
                  <Shield className={`w-8 h-8 ${getSafetyColor(safetyScore.overall)}`} />
                  <div className="text-right">
                    <div className={`text-3xl font-bold ${getSafetyColor(safetyScore.overall)}`}>
                      {safetyScore.overall}
                      <span className="text-xl">/100</span>
                    </div>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-white mb-1">Safety Score</h3>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <TrendingUp className="w-4 h-4 text-green-400" />
                  <span>+{safetyScore.trend} from last week</span>
                </div>

                {expandedCard === 'safety' && (
                  <div className="mt-4 pt-4 border-t border-slate-700 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">Safe Browsing</span>
                      <span className="text-green-400 font-medium">{safetyScore.safeBrowsing}/100</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">Screen Time</span>
                      <span className="text-green-400 font-medium">{safetyScore.screenTime}/100</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">Social Media</span>
                      <span className="text-green-400 font-medium">{safetyScore.socialMedia}/100</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">Physical Safety</span>
                      <span className="text-green-400 font-medium">{safetyScore.physicalSafety}/100</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
                <div className="flex items-start justify-between mb-4">
                  <Shield className="w-8 h-8 text-blue-400" />
                  <div className="text-right">
                    <div className="text-3xl font-bold text-white">{threatsBlocked.total}</div>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-white mb-1">Threats Blocked</h3>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <TrendingDown className="w-4 h-4 text-green-400" />
                  <span>{Math.abs(threatsBlocked.trend)}% vs last month</span>
                </div>
                <div className="mt-4 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">Adult Content</span>
                    <span className="text-red-400">{threatsBlocked.breakdown.adultContent}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">Violence</span>
                    <span className="text-orange-400">{threatsBlocked.breakdown.violence}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">Drugs</span>
                    <span className="text-yellow-400">{threatsBlocked.breakdown.drugs}</span>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
                <div className="flex items-start justify-between mb-4">
                  <Bell className="w-8 h-8 text-yellow-400" />
                  <div className="text-right">
                    <div className="text-3xl font-bold text-white">
                      {activeAlerts.filter((a) => a.status === 'active').length}
                    </div>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-white mb-1">Active Alerts</h3>
                <p className="text-sm text-gray-400 mb-4">Requiring attention</p>
                <div className="space-y-1">
                  {activeAlerts
                    .filter((a) => a.status === 'active')
                    .slice(0, 2)
                    .map((alert) => (
                      <div key={alert.id} className="flex items-center gap-2 text-xs">
                        <div
                          className={`w-2 h-2 rounded-full ${
                            alert.severity === 'high' ? 'bg-red-400' : 'bg-yellow-400'
                          }`}
                        />
                        <span className="text-gray-400 truncate">{alert.title}</span>
                      </div>
                    ))}
                </div>
                <button className="mt-3 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors">
                  View All
                </button>
              </div>

              <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
                <div className="flex items-start justify-between mb-4">
                  <Calendar className="w-8 h-8 text-green-400" />
                  <div className="text-right">
                    <div className="text-3xl font-bold text-white">127</div>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-white mb-1">Protection Days</h3>
                <p className="text-sm text-gray-400 mb-4">Keeping your family safe</p>
                <div className="flex items-center gap-2 mb-2">
                  <div className="text-2xl">🏆</div>
                  <span className="text-sm text-green-400 font-medium">4-Month Streak</span>
                </div>
                <div className="text-xs text-gray-400">Next milestone: 150 days (+23)</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
                <h3 className="text-lg font-semibold text-white mb-4">Screen Time Trends (Last 30 Days)</h3>
                <div className="h-64 flex items-end justify-between gap-1">
                  {screenTimeData.slice(-15).map((day, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full flex flex-col gap-0.5">
                        <div
                          className="w-full bg-blue-500 rounded-t"
                          style={{ height: `${(day.total / 6) * 100}%`, minHeight: '2px' }}
                          title={`Total: ${day.total.toFixed(1)}h`}
                        />
                      </div>
                      <span className="text-xs text-gray-500 rotate-45 mt-2">{day.date.split(' ')[1]}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-4 mt-4 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded" />
                    <span className="text-gray-400">Total Time</span>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
                <h3 className="text-lg font-semibold text-white mb-4">App Usage Breakdown</h3>
                <div className="space-y-3">
                  {appUsage.slice(0, 5).map((app, index) => (
                    <div key={index}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-300">{app.name}</span>
                        <span className="text-sm text-gray-400">{app.hours}h ({app.value}%)</span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-2">
                        <div
                          className="h-2 rounded-full transition-all"
                          style={{ width: `${app.value}%`, backgroundColor: app.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-800 rounded-xl border border-slate-700 mb-8">
              <h3 className="text-lg font-semibold text-white mb-4">Weekly Activity Heatmap</h3>
              <div className="overflow-x-auto">
                <div className="inline-grid grid-cols-25 gap-1 min-w-max">
                  <div className="col-span-1" />
                  {Array.from({ length: 24 }, (_, i) => (
                    <div key={i} className="text-xs text-gray-500 text-center">
                      {i}
                    </div>
                  ))}
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, dayIndex) => (
                    <>
                      <div key={`day-${dayIndex}`} className="text-sm text-gray-400 flex items-center">
                        {day}
                      </div>
                      {Array.from({ length: 24 }, (_, hourIndex) => {
                        const dataPoint = heatmapData.find((d) => d.day === day && d.hour === hourIndex);
                        const intensity = dataPoint?.intensity || 0;
                        const opacity = Math.min(intensity / 100, 1);

                        return (
                          <div
                            key={`${dayIndex}-${hourIndex}`}
                            className="w-8 h-8 rounded cursor-pointer hover:ring-2 hover:ring-blue-400 transition-all"
                            style={{
                              backgroundColor: `rgba(59, 130, 246, ${opacity})`,
                            }}
                            title={`${day} ${hourIndex}:00 - ${intensity}% active`}
                          />
                        );
                      })}
                    </>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between mt-4 text-xs text-gray-400">
                <span>Less Active</span>
                <div className="flex items-center gap-1">
                  {[0.2, 0.4, 0.6, 0.8, 1].map((opacity, i) => (
                    <div
                      key={i}
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: `rgba(59, 130, 246, ${opacity})` }}
                    />
                  ))}
                </div>
                <span>More Active</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-400" />
                  Peer Comparison
                </h3>
                <p className="text-sm text-gray-400 mb-4">Emma vs typical 12-year-olds</p>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-300">Screen Time</span>
                      <span className="text-xs text-green-400">22% below average</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-slate-700 rounded-full h-2">
                        <div className="h-2 bg-blue-500 rounded-full" style={{ width: '78%' }} />
                      </div>
                      <span className="text-xs text-gray-400">3.5h</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 bg-slate-700 rounded-full h-2">
                        <div className="h-2 bg-gray-500 rounded-full" style={{ width: '100%' }} />
                      </div>
                      <span className="text-xs text-gray-400">4.5h</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-300">Social Media</span>
                      <span className="text-xs text-green-400">50% below average</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-slate-700 rounded-full h-2">
                        <div className="h-2 bg-blue-500 rounded-full" style={{ width: '50%' }} />
                      </div>
                      <span className="text-xs text-gray-400">45m</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-300">Educational</span>
                      <span className="text-xs text-green-400">50% above average</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-slate-700 rounded-full h-2">
                        <div className="h-2 bg-green-500 rounded-full" style={{ width: '150%' }} />
                      </div>
                      <span className="text-xs text-gray-400">30m</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <p className="text-sm text-green-400">
                    Emma has healthier digital habits than 72% of peers in her age group
                  </p>
                </div>
              </div>

              <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-400" />
                  Historical Progress
                </h3>
                <p className="text-sm text-gray-400 mb-4">Emma's improvement over time</p>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-white mb-2">Month-over-Month</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">Screen Time</span>
                        <span className="text-green-400 text-sm flex items-center gap-1">
                          <TrendingDown className="w-4 h-4" />
                          12%
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">Blocked Attempts</span>
                        <span className="text-green-400 text-sm flex items-center gap-1">
                          <TrendingDown className="w-4 h-4" />
                          35%
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-400">Educational Usage</span>
                        <span className="text-green-400 text-sm flex items-center gap-1">
                          <TrendingUp className="w-4 h-4" />
                          40%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-white mb-2">Milestones</h4>
                    <div className="space-y-2">
                      {historicalComparison.milestones.map((milestone, index) => (
                        <div key={index} className="flex items-center gap-2">
                          {milestone.achieved ? (
                            <CheckCircle className="w-4 h-4 text-green-400" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-blue-400 flex items-center justify-center">
                              <span className="text-xs text-blue-400">
                                {milestone.progress}
                              </span>
                            </div>
                          )}
                          <span className="text-sm text-gray-400">{milestone.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {selectedTab === 'insights' && (
          <>
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-6">
                <Brain className="w-8 h-8 text-blue-400" />
                <div>
                  <h2 className="text-2xl font-bold text-white">AI-Powered Insights</h2>
                  <p className="text-gray-400">Intelligent observations and recommendations</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 mb-8">
                {aiInsights.map((insight) => (
                  <div
                    key={insight.id}
                    className="p-6 bg-slate-800 rounded-xl border border-slate-700 hover:border-blue-500/50 transition-all"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-lg ${getInsightColor(insight.type)}`}>
                        {getInsightIcon(insight.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-lg font-semibold text-white">{insight.title}</h3>
                          <span className="text-xs text-gray-400">
                            {insight.confidence}% confidence
                          </span>
                        </div>
                        <p className="text-blue-400 mb-2">{insight.description}</p>
                        <p className="text-sm text-gray-400 mb-3">{insight.explanation}</p>
                        <div className="p-3 bg-slate-700/50 rounded-lg mb-3">
                          <p className="text-sm text-gray-300">
                            <span className="font-medium text-white">Suggestion: </span>
                            {insight.suggestion}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {insight.actions.map((action, index) => (
                            <button
                              key={index}
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium transition-colors"
                            >
                              {action}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                🔮 Predictive Analysis
              </h2>
              <div className="grid grid-cols-1 gap-4">
                {predictiveAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-6 bg-slate-800 rounded-xl border border-slate-700"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-lg font-semibold text-white">{alert.type}</h3>
                      <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-sm rounded-full">
                        {alert.confidence}% confidence
                      </span>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <h4 className="text-sm font-medium text-gray-400 mb-2">Indicators:</h4>
                        <ul className="space-y-1">
                          {alert.indicators.map((indicator, index) => (
                            <li key={index} className="text-sm text-gray-300 flex items-start gap-2">
                              <span className="text-blue-400 mt-1">•</span>
                              {indicator}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                        <p className="text-sm text-yellow-400">
                          <span className="font-medium">Predicted outcome: </span>
                          {alert.prediction}
                        </p>
                      </div>
                      <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                        <p className="text-sm text-green-400">
                          <span className="font-medium">Prevention: </span>
                          {alert.prevention}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {alert.actions.map((action, index) => (
                          <button
                            key={index}
                            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-sm font-medium transition-colors"
                          >
                            {action}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                🎯 Risk Assessment Dashboard
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {riskScores.map((risk, index) => (
                  <div key={index} className="p-6 bg-slate-800 rounded-xl border border-slate-700">
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-lg font-semibold text-white">{risk.category}</h3>
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getRiskColor(risk.level)}`}>
                          {risk.score}/100
                        </div>
                        <span className={`text-xs uppercase ${getRiskColor(risk.level)}`}>
                          {risk.level}
                        </span>
                      </div>
                    </div>
                    <div className="mb-3">
                      <div className="w-full bg-slate-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            risk.level === 'low'
                              ? 'bg-green-500'
                              : risk.level === 'medium'
                              ? 'bg-yellow-500'
                              : 'bg-red-500'
                          }`}
                          style={{ width: `${risk.score}%` }}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      {risk.factors.map((factor, factorIndex) => (
                        <div key={factorIndex} className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-gray-300">{factor}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-700">
                      <span className="text-xs text-gray-400">
                        Confidence: <span className="capitalize">{risk.confidence}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 p-6 bg-green-500/10 border border-green-500/30 rounded-xl">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-green-400" />
                  <div>
                    <h3 className="text-lg font-semibold text-white">Overall Risk Level: LOW</h3>
                    <p className="text-sm text-gray-400 flex items-center gap-2">
                      <TrendingDown className="w-4 h-4 text-green-400" />
                      Trend: Improving
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {selectedTab === 'reports' && (
          <div className="space-y-6">
            <div className="p-6 bg-slate-800 rounded-xl border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4">Weekly Executive Summary</h2>
              <p className="text-gray-400 mb-6">Emma's Weekly Safety Report - Oct 25-31, 2025</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-slate-700/50 rounded-lg">
                  <div className="text-2xl font-bold text-green-400 mb-1">Excellent</div>
                  <div className="text-sm text-gray-400">Overall Status</div>
                </div>
                <div className="p-4 bg-slate-700/50 rounded-lg">
                  <div className="text-2xl font-bold text-white mb-1">94/100</div>
                  <div className="text-sm text-gray-400">Safety Score (+3)</div>
                </div>
                <div className="p-4 bg-slate-700/50 rounded-lg">
                  <div className="text-2xl font-bold text-white mb-1">100%</div>
                  <div className="text-sm text-gray-400">Compliance</div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Highlights</h3>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2 text-sm">
                      <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                      <span className="text-gray-300">Emma stayed under screen limits all 7 days</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                      <span className="text-gray-300">No high-risk content accessed</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                      <span className="text-gray-300">Completed 5 educational sessions</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                      <span className="text-gray-300">1 concerning search detected and addressed</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Recommendations</h3>
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li className="flex items-start gap-2">
                      <ChevronRight className="w-5 h-5 text-blue-400 flex-shrink-0" />
                      Continue current screen time limits (working well)
                    </li>
                    <li className="flex items-start gap-2">
                      <ChevronRight className="w-5 h-5 text-blue-400 flex-shrink-0" />
                      Monitor TikTok usage (trending upward)
                    </li>
                    <li className="flex items-start gap-2">
                      <ChevronRight className="w-5 h-5 text-blue-400 flex-shrink-0" />
                      Praise Emma for staying within limits all week
                    </li>
                  </ul>
                </div>
              </div>

              <button className="mt-6 w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium transition-colors">
                Download Full Report (PDF)
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button className="p-6 bg-slate-800 rounded-xl border border-slate-700 hover:border-blue-500 transition-all text-left">
                <Download className="w-8 h-8 text-blue-400 mb-3" />
                <h3 className="text-lg font-semibold text-white mb-1">Export CSV</h3>
                <p className="text-sm text-gray-400">Screen time, app usage, location data</p>
              </button>

              <button className="p-6 bg-slate-800 rounded-xl border border-slate-700 hover:border-blue-500 transition-all text-left">
                <Download className="w-8 h-8 text-blue-400 mb-3" />
                <h3 className="text-lg font-semibold text-white mb-1">Generate PDF</h3>
                <p className="text-sm text-gray-400">Comprehensive 30-page report</p>
              </button>

              <button className="p-6 bg-slate-800 rounded-xl border border-slate-700 hover:border-blue-500 transition-all text-left">
                <Download className="w-8 h-8 text-blue-400 mb-3" />
                <h3 className="text-lg font-semibold text-white mb-1">Email Report</h3>
                <p className="text-sm text-gray-400">Schedule daily, weekly, or monthly</p>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
