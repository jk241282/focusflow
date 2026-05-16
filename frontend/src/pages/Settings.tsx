import { useState } from 'react';
import { User, Bell, Palette, Clock, Download, Shield, LogOut } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { usePomodoroStore } from '../stores/pomodoroStore';
import { exportAPI } from '../services/api';
import toast from 'react-hot-toast';

type SettingsTab = 'profile' | 'pomodoro' | 'notifications' | 'appearance' | 'data' | 'account';

const tabs: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
  { id: 'profile', label: '个人资料', icon: User },
  { id: 'pomodoro', label: '番茄钟设置', icon: Clock },
  { id: 'notifications', label: '通知', icon: Bell },
  { id: 'appearance', label: '外观', icon: Palette },
  { id: 'data', label: '数据管理', icon: Download },
  { id: 'account', label: '账号安全', icon: Shield },
];

export default function Settings() {
  const { user, updateProfile, updateSettings: updateUserSettings, logout } = useAuthStore();
  const { settings, updateSettings } = usePomodoroStore();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [name, setName] = useState(user?.name || '');
  const [theme, setTheme] = useState(user?.settings?.theme || 'system');
  const [localPomodoro, setLocalPomodoro] = useState(settings);
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile({ name });
      toast.success('资料已更新');
    } catch {
      toast.error('更新失败');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTheme = async (newTheme: string) => {
    setTheme(newTheme as any);
    const updatedSettings = { ...user!.settings, theme: newTheme as any };
    await updateUserSettings(updatedSettings);

    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (newTheme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.classList.toggle('dark', prefersDark);
    }
    toast.success('主题已更新');
  };

  const handleSavePomodoro = async () => {
    setSaving(true);
    try {
      await updateSettings(localPomodoro);
      toast.success('番茄钟设置已保存');
    } catch {
      toast.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async (type: string, format: string) => {
    try {
      const api = type === 'tasks' ? exportAPI.tasks : exportAPI.sessions;
      const response = await api(format);
      const url = URL.createObjectURL(response.data as Blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `FocusFlow-${type}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('导出成功');
    } catch {
      toast.error('导出失败');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">设置</h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Tab sidebar */}
        <div className="lg:w-56 flex flex-wrap lg:flex-col gap-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <tab.icon size={18} />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 card p-6">
          {/* Profile */}
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">个人资料</h2>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400 to-deep-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{user?.name}</p>
                  <p className="text-sm text-gray-500">{user?.email}</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">昵称</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  placeholder="你的名字"
                />
              </div>
              <button onClick={handleSaveProfile} disabled={saving} className="btn-primary">
                {saving ? '保存中...' : '保存修改'}
              </button>
            </div>
          )}

          {/* Pomodoro Settings */}
          {activeTab === 'pomodoro' && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">番茄钟设置</h2>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 mb-2 block">
                  专注时长：{localPomodoro.focusMinutes} 分钟
                </label>
                <input
                  type="range"
                  min="5" max="60" step="5"
                  value={localPomodoro.focusMinutes}
                  onChange={(e) => setLocalPomodoro({ ...localPomodoro, focusMinutes: parseInt(e.target.value) })}
                  className="w-full accent-tomato-500"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 mb-2 block">
                  短休息时长：{localPomodoro.shortBreakMinutes} 分钟
                </label>
                <input
                  type="range"
                  min="1" max="20" step="1"
                  value={localPomodoro.shortBreakMinutes}
                  onChange={(e) => setLocalPomodoro({ ...localPomodoro, shortBreakMinutes: parseInt(e.target.value) })}
                  className="w-full accent-mint-500"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 mb-2 block">
                  长休息时长：{localPomodoro.longBreakMinutes} 分钟
                </label>
                <input
                  type="range"
                  min="5" max="45" step="5"
                  value={localPomodoro.longBreakMinutes}
                  onChange={(e) => setLocalPomodoro({ ...localPomodoro, longBreakMinutes: parseInt(e.target.value) })}
                  className="w-full accent-mint-500"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 mb-2 block">
                  长休息间隔（每几个番茄后）
                </label>
                <input
                  type="number"
                  min="1" max="10"
                  value={localPomodoro.longBreakInterval}
                  onChange={(e) => setLocalPomodoro({ ...localPomodoro, longBreakInterval: parseInt(e.target.value) })}
                  className="input-field w-24 text-center"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={localPomodoro.autoStartBreak}
                    onChange={(e) => setLocalPomodoro({ ...localPomodoro, autoStartBreak: e.target.checked })}
                    className="w-4 h-4 rounded accent-primary-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">专注结束后自动开始休息</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={localPomodoro.autoStartFocus}
                    onChange={(e) => setLocalPomodoro({ ...localPomodoro, autoStartFocus: e.target.checked })}
                    className="w-4 h-4 rounded accent-primary-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">休息结束后自动开始专注</span>
                </label>
              </div>
              <button onClick={handleSavePomodoro} disabled={saving} className="btn-primary">
                {saving ? '保存中...' : '保存番茄钟设置'}
              </button>
            </div>
          )}

          {/* Notifications */}
          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">通知设置</h2>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.notificationEnabled}
                  onChange={(e) => {
                    const updated = { ...settings, notificationEnabled: e.target.checked };
                    setLocalPomodoro(updated);
                    updateSettings(updated);
                  }}
                  className="w-4 h-4 rounded accent-primary-500"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">启用浏览器通知</span>
              </label>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 mb-2 block">提示音</label>
                <select
                  value={localPomodoro.sound}
                  onChange={(e) => setLocalPomodoro({ ...localPomodoro, sound: e.target.value as any })}
                  className="input-field w-48"
                >
                  <option value="default">默认</option>
                  <option value="soft">柔和</option>
                  <option value="wave">海浪声</option>
                  <option value="none">静音</option>
                </select>
              </div>
              <button onClick={handleSavePomodoro} className="btn-primary">保存</button>
            </div>
          )}

          {/* Appearance */}
          {activeTab === 'appearance' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">外观设置</h2>
              <div className="grid grid-cols-3 gap-3">
                {(['light', 'dark', 'system'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => handleSaveTheme(t)}
                    className={`p-4 rounded-2xl border-2 text-center transition-all ${
                      theme === t
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/10'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full mx-auto mb-2 ${
                      t === 'light' ? 'bg-amber-400' : t === 'dark' ? 'bg-gray-700' : 'bg-gradient-to-r from-amber-400 to-gray-700'
                    }`} />
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {t === 'light' ? '浅色' : t === 'dark' ? '深色' : '跟随系统'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Data */}
          {activeTab === 'data' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">数据管理</h2>
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">导出任务数据</p>
                    <p className="text-xs text-gray-500">导出所有任务为 JSON 或 CSV</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleExport('tasks', 'json')} className="btn-secondary text-xs px-3 py-1.5">JSON</button>
                    <button onClick={() => handleExport('tasks', 'csv')} className="btn-secondary text-xs px-3 py-1.5">CSV</button>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">导出番茄历史</p>
                    <p className="text-xs text-gray-500">导出所有番茄记录</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleExport('sessions', 'json')} className="btn-secondary text-xs px-3 py-1.5">JSON</button>
                    <button onClick={() => handleExport('sessions', 'csv')} className="btn-secondary text-xs px-3 py-1.5">CSV</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Account */}
          {activeTab === 'account' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">账号安全</h2>
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  邮箱：{user?.email}
                </p>
                <p className="text-xs text-gray-400">
                  注册时间：{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('zh-CN') : '未知'}
                </p>
              </div>
              <button
                onClick={() => { logout(); toast.success('已退出'); }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-tomato-500/10 text-tomato-500 hover:bg-tomato-500/20 transition-colors text-sm"
              >
                <LogOut size={16} />
                退出登录
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
