import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Target, Clock, CheckCircle2, TrendingUp, AlertTriangle, Lightbulb } from 'lucide-react';
import { statsAPI } from '../services/api';
import { WeeklyDay, HeatmapDay, TagStat, Insights, DailyQuote } from '../types';
import { formatMinutes } from '../utils/formatTime';
import { getWeekday } from '../utils/dateHelper';

const COLORS = ['#F97316', '#3B82F6', '#10B981', '#EF4444'];

export default function Statistics() {
  const [weekly, setWeekly] = useState<WeeklyDay[]>([]);
  const [heatmap, setHeatmap] = useState<HeatmapDay[]>([]);
  const [tagStats, setTagStats] = useState<TagStat[]>([]);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [quote, setQuote] = useState<DailyQuote | null>(null);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [weeklyRes, heatmapRes, tagsRes, insightsRes, quoteRes] = await Promise.all([
          statsAPI.getWeekly(),
          statsAPI.getHeatmap(),
          statsAPI.getTags(),
          statsAPI.getInsights(),
          statsAPI.getQuote(),
        ]);
        setWeekly(weeklyRes.data.weekly);
        setHeatmap(heatmapRes.data.heatmap);
        setStreak(heatmapRes.data.currentStreak);
        setTagStats(tagsRes.data.tagStats);
        setInsights(insightsRes.data.insights);
        setQuote(quoteRes.data);
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
      </div>
    );
  }

  const weeklyTotalPomodoros = weekly.reduce((sum, d) => sum + d.pomodoros, 0);
  const weeklyTotalMinutes = weekly.reduce((sum, d) => sum + d.focusMinutes, 0);
  const weeklyTotalTasks = weekly.reduce((sum, d) => sum + (d.tasksCompleted || 0), 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">数据统计</h1>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-2">
            <Clock size={16} className="text-tomato-500" />
            <span className="text-xs text-gray-500">本周番茄数</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{weeklyTotalPomodoros}</div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-2">
            <Target size={16} className="text-deep-500" />
            <span className="text-xs text-gray-500">本周专注时长</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{formatMinutes(weeklyTotalMinutes)}</div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 size={16} className="text-mint-500" />
            <span className="text-xs text-gray-500">本周完成任务</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{weeklyTotalTasks}</div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={16} className="text-primary-500" />
            <span className="text-xs text-gray-500">连续专注天数</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{streak} 天</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weekly bar chart */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">本周专注趋势</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={weekly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" tickFormatter={getWeekday} tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                formatter={(value: number, name: string) => [value, name === 'pomodoros' ? '番茄数' : '分钟']}
              />
              <Bar dataKey="pomodoros" fill="#F97316" radius={[8, 8, 0, 0]} name="番茄数" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tag pie chart */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">专注时间分布</h3>
          {tagStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={tagStats}
                  dataKey="count"
                  nameKey="_id"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ _id, count }) => `${_id} (${count})`}
                >
                  {tagStats.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-400">
              暂无数据
            </div>
          )}
        </div>
      </div>

      {/* Heatmap */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">打卡热力图（近三个月）</h3>
        <div className="grid grid-cols-7 gap-1 lg:gap-2">
          {['日', '一', '二', '三', '四', '五', '六'].map(d => (
            <div key={d} className="text-center text-[10px] text-gray-400 py-1">{d}</div>
          ))}
          {heatmap.slice(-35).map((day) => {
            let bgColor = 'bg-gray-100 dark:bg-gray-800';
            if (day.count >= 10) bgColor = 'bg-mint-600';
            else if (day.count >= 6) bgColor = 'bg-mint-500';
            else if (day.count >= 3) bgColor = 'bg-mint-400';
            else if (day.count >= 1) bgColor = 'bg-mint-300';

            return (
              <div
                key={day._id}
                className={`aspect-square rounded-md ${bgColor} transition-colors`}
                title={`${day._id}: ${day.count} 个番茄, ${day.minutes} 分钟`}
              />
            );
          })}
        </div>
        <div className="flex items-center justify-end gap-2 mt-3 text-xs text-gray-400">
          <span>少</span>
          <div className="w-3 h-3 rounded bg-gray-100 dark:bg-gray-800" />
          <div className="w-3 h-3 rounded bg-mint-300" />
          <div className="w-3 h-3 rounded bg-mint-400" />
          <div className="w-3 h-3 rounded bg-mint-500" />
          <div className="w-3 h-3 rounded bg-mint-600" />
          <span>多</span>
        </div>
      </div>

      {/* Insights */}
      {insights && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Lightbulb size={20} className="text-amber-500" />
            效率洞察
          </h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 text-center">
              <div className="text-lg font-bold text-gray-900 dark:text-white">{insights.avgPomodorosPerTask}</div>
              <div className="text-xs text-gray-500 mt-1">平均番茄/任务</div>
            </div>
            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 text-center">
              <div className="text-lg font-bold text-gray-900 dark:text-white">{insights.completionRate}%</div>
              <div className="text-xs text-gray-500 mt-1">任务完成率</div>
            </div>
            <div className="p-4 rounded-2xl bg-tomato-50 dark:bg-tomato-500/10 text-center">
              <div className="text-lg font-bold text-tomato-500">{insights.overdueCount}</div>
              <div className="text-xs text-tomato-400 mt-1 flex items-center justify-center gap-1">
                <AlertTriangle size={10} />
                逾期任务
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 text-center">
              <div className="text-lg font-bold text-gray-900 dark:text-white">
                {insights.bestHours[0]?._id ?? '--'}:00
              </div>
              <div className="text-xs text-gray-500 mt-1">最佳专注时段</div>
            </div>
          </div>
          {quote && (
            <div className="mt-4 p-3 rounded-xl bg-primary-50 dark:bg-primary-500/10 text-center">
              <p className="text-sm text-primary-700 dark:text-primary-300 italic">
                "{quote.quote}" — {quote.author}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
