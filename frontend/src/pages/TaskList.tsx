import { useEffect, useState } from 'react';
import { Search, Filter, Plus, Trash2, Edit3, CheckCircle2, Clock, ChevronDown, Download } from 'lucide-react';
import { useTaskStore } from '../stores/taskStore';
import { Task } from '../types';
import { formatDate, formatDateFull, isOverdue } from '../utils/dateHelper';
import { triggerConfetti } from '../utils/achievements';
import { exportAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function TaskList() {
  const { tasks, fetchTasks, createTask, updateTask, deleteTask, updateTaskStatus, filter, setFilter } = useTaskStore();
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as 'high' | 'medium' | 'low',
    tags: [] as string[],
    dueDate: '',
    estimatedPomodoros: 1,
  });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    try {
      if (editingTask) {
        await updateTask(editingTask._id, formData);
        toast.success('任务已更新');
      } else {
        await createTask(formData);
        toast.success('任务已创建');
      }
      resetForm();
    } catch {
      toast.error('操作失败');
    }
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', priority: 'medium', tags: [], dueDate: '', estimatedPomodoros: 1 });
    setEditingTask(null);
    setShowForm(false);
  };

  const handleComplete = (id: string, currentStatus: string) => {
    updateTaskStatus(id, currentStatus === 'done' ? 'todo' : 'done');
    if (currentStatus !== 'done') triggerConfetti();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除？')) return;
    await deleteTask(id);
    toast.success('已删除');
  };

  const handleBatchDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`确定删除 ${selectedIds.size} 个任务？`)) return;
    const { batchOperation } = useTaskStore.getState();
    await batchOperation(Array.from(selectedIds), 'delete');
    setSelectedIds(new Set());
    toast.success('批量删除成功');
  };

  const handleExport = async (format: string) => {
    try {
      const response = await exportAPI.tasks(format);
      const url = URL.createObjectURL(response.data as Blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `FocusFlow-tasks.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('导出成功');
    } catch {
      toast.error('导出失败');
    }
  };

  const priorityColors: Record<string, string> = {
    high: 'text-tomato-500 bg-tomato-500/10 border-tomato-500/20',
    medium: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    low: 'text-gray-500 bg-gray-100 dark:bg-gray-800 border-gray-200',
  };

  const tagOptions = ['工作', '学习', '生活', '娱乐'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">任务清单</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => handleExport('json')}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              <Download size={16} />
              导出
            </button>
          </div>
          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={18} />
            新建任务
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={filter.search}
              onChange={(e) => setFilter({ search: e.target.value })}
              placeholder="搜索任务..."
              className="input-field pl-9 text-sm"
            />
          </div>
          <select
            value={filter.status}
            onChange={(e) => setFilter({ status: e.target.value })}
            className="input-field w-28 text-sm"
          >
            <option value="all">全部状态</option>
            <option value="todo">待办</option>
            <option value="in-progress">进行中</option>
            <option value="done">已完成</option>
          </select>
          <select
            value={filter.priority}
            onChange={(e) => setFilter({ priority: e.target.value })}
            className="input-field w-28 text-sm"
          >
            <option value="all">全部优先级</option>
            <option value="high">高</option>
            <option value="medium">中</option>
            <option value="low">低</option>
          </select>
          <select
            value={filter.tag}
            onChange={(e) => setFilter({ tag: e.target.value })}
            className="input-field w-28 text-sm"
          >
            <option value="all">全部标签</option>
            {tagOptions.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          {selectedIds.size > 0 && (
            <button onClick={handleBatchDelete} className="px-4 py-2 rounded-xl bg-tomato-500 text-white text-sm hover:bg-tomato-600">
              删除 ({selectedIds.size})
            </button>
          )}
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-4">{editingTask ? '编辑任务' : '新建任务'}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="input-field"
              placeholder="任务标题 *"
              required
            />
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input-field resize-none h-20"
              placeholder="任务描述（可选）"
            />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                className="input-field"
              >
                <option value="high">高优先级</option>
                <option value="medium">中优先级</option>
                <option value="low">低优先级</option>
              </select>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="input-field"
              />
              <input
                type="number"
                value={formData.estimatedPomodoros}
                onChange={(e) => setFormData({ ...formData, estimatedPomodoros: parseInt(e.target.value) || 1 })}
                className="input-field"
                min="1"
                placeholder="预估番茄数"
              />
              <div className="flex items-center gap-2 flex-wrap">
                {tagOptions.map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      const tags = formData.tags.includes(tag)
                        ? formData.tags.filter(t => t !== tag)
                        : [...formData.tags, tag];
                      setFormData({ ...formData, tags });
                    }}
                    className={`text-xs px-3 py-1.5 rounded-xl border transition-all ${
                      formData.tags.includes(tag)
                        ? 'bg-primary-500 text-white border-primary-500'
                        : 'bg-white dark:bg-gray-800 text-gray-600 border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button type="submit" className="btn-primary">
                {editingTask ? '保存' : '创建'}
              </button>
              <button type="button" onClick={resetForm} className="btn-secondary">取消</button>
            </div>
          </form>
        </div>
      )}

      {/* Task list */}
      <div className="space-y-2">
        {tasks.length === 0 ? (
          <div className="card p-12 text-center">
            <CheckCircle2 size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-gray-500 dark:text-gray-400">暂无任务</p>
          </div>
        ) : (
          tasks.map(task => (
            <div
              key={task._id}
              className={`card p-4 hover:shadow-md transition-all border-l-4 ${
                task.status === 'done'
                  ? 'border-l-mint-500 opacity-75'
                  : task.priority === 'high'
                  ? 'border-l-tomato-500'
                  : 'border-l-transparent'
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={selectedIds.has(task._id)}
                  onChange={() => {
                    const newSet = new Set(selectedIds);
                    if (newSet.has(task._id)) newSet.delete(task._id);
                    else newSet.add(task._id);
                    setSelectedIds(newSet);
                  }}
                  className="mt-1.5 w-4 h-4 rounded accent-primary-500"
                />
                <button
                  onClick={() => handleComplete(task._id, task.status)}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all mt-0.5 ${
                    task.status === 'done'
                      ? 'bg-mint-500 border-mint-500 text-white'
                      : 'border-gray-300 dark:border-gray-600 hover:border-mint-500'
                  }`}
                >
                  {task.status === 'done' && <CheckCircle2 size={14} />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className={`text-sm font-semibold truncate ${
                      task.status === 'done'
                        ? 'text-gray-400 line-through'
                        : 'text-gray-900 dark:text-white'
                    }`}>
                      {task.title}
                    </h4>
                    <span className={`text-[10px] px-2 py-0.5 rounded-lg font-medium border ${priorityColors[task.priority]}`}>
                      {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}
                    </span>
                  </div>
                  {task.description && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-1">{task.description}</p>
                  )}
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {task.tags.map(tag => (
                      <span key={tag} className="text-[10px] px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500">
                        {tag}
                      </span>
                    ))}
                    {task.dueDate && (
                      <span className={`text-[10px] flex items-center gap-1 ${isOverdue(task.dueDate) && task.status !== 'done' ? 'text-tomato-500 font-medium' : 'text-gray-400'}`}>
                        <Clock size={10} />
                        {isOverdue(task.dueDate) && task.status !== 'done' ? '已逾期: ' : ''}
                        {formatDateFull(task.dueDate)}
                      </span>
                    )}
                    <span className="text-[10px] text-gray-400">
                      {task.estimatedPomodoros > 0 && `预估 ${task.estimatedPomodoros} 🍅`}
                      {task.actualPomodoros > 0 && ` / 实际 ${task.actualPomodoros} 🍅`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setFormData({
                        title: task.title,
                        description: task.description,
                        priority: task.priority,
                        tags: task.tags,
                        dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
                        estimatedPomodoros: task.estimatedPomodoros,
                      });
                      setEditingTask(task);
                      setShowForm(true);
                    }}
                    className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(task._id)}
                    className="p-2 rounded-xl text-gray-400 hover:text-tomato-500 hover:bg-tomato-50 dark:hover:bg-tomato-500/10"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
