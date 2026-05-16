import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DndContext, closestCorners, DragEndEvent,
  PointerSensor, TouchSensor, useSensor, useSensors,
} from '@dnd-kit/core';
import {
  SortableContext, verticalListSortingStrategy, useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus, GripVertical, Clock, Tag, Trash2, Edit3, CheckCircle2, AlertCircle } from 'lucide-react';
import { useTaskStore } from '../stores/taskStore';
import { Task } from '../types';
import { formatDate, isOverdue } from '../utils/dateHelper';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const columns = [
  { id: 'todo', title: '待办', color: 'bg-gray-100 dark:bg-gray-800' },
  { id: 'in-progress', title: '进行中', color: 'bg-deep-100 dark:bg-deep-500/10' },
  { id: 'done', title: '已完成', color: 'bg-mint-100 dark:bg-mint-500/10' },
] as const;

function SortableTaskCard({ task }: { task: Task }) {
  const { updateTask, deleteTask } = useTaskStore();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task._id,
    data: { task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const priorityColors: Record<string, string> = {
    high: 'text-tomato-500 bg-tomato-500/10',
    medium: 'text-amber-500 bg-amber-500/10',
    low: 'text-gray-500 bg-gray-100 dark:bg-gray-800',
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`card p-4 ${isDragging ? 'shadow-xl ring-2 ring-primary-500/50' : ''}`}
    >
      <div className="flex items-start gap-2">
        <button {...attributes} {...listeners} className="mt-0.5 cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600">
          <GripVertical size={16} />
        </button>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
            {task.title}
          </h4>
          {task.description && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
              {task.description}
            </p>
          )}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className={`text-[10px] px-2 py-0.5 rounded-lg font-medium ${priorityColors[task.priority]}`}>
              {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}
            </span>
            {task.tags.map(tag => (
              <span key={tag} className="text-[10px] px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500">
                {tag}
              </span>
            ))}
            {task.dueDate && (
              <span className={`text-[10px] flex items-center gap-1 ${isOverdue(task.dueDate) && task.status !== 'done' ? 'text-tomato-500' : 'text-gray-400'}`}>
                <Clock size={10} />
                {formatDate(task.dueDate)}
              </span>
            )}
            <span className="text-[10px] text-gray-400 ml-auto">
              {task.actualPomodoros}/{task.estimatedPomodoros} 🍅
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <button
            onClick={() => {
              const newTitle = prompt('编辑任务标题', task.title);
              if (newTitle) updateTask(task._id, { title: newTitle });
            }}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <Edit3 size={12} />
          </button>
          <button
            onClick={() => {
              if (confirm('确定删除该任务？')) {
                deleteTask(task._id);
                toast.success('任务已删除');
              }
            }}
            className="p-1 rounded-lg text-gray-400 hover:text-tomato-500 hover:bg-tomato-50 dark:hover:bg-tomato-500/10"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function TaskBoard() {
  const { tasks, fetchTasks, reorderTasks, createTask, updateTask } = useTaskStore();
  const navigate = useNavigate();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<'high' | 'medium' | 'low'>('medium');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  );

  useEffect(() => { fetchTasks(); }, []);

  const getColumnTasks = (status: string) =>
    tasks.filter(t => t.status === status).sort((a, b) => a.order - b.order);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeTask = tasks.find(t => t._id === active.id);
    if (!activeTask) return;

    const overTask = tasks.find(t => t._id === over.id);
    const overColumn = columns.find(c => c.id === over.id);

    let newStatus = activeTask.status;
    if (overTask) {
      newStatus = overTask.status;
    } else if (overColumn) {
      newStatus = overColumn.id;
    }

    const columnTasks = getColumnTasks(newStatus).filter(t => t._id !== activeTask._id);
    let newIndex = columnTasks.length;
    if (overTask) {
      newIndex = columnTasks.findIndex(t => t._id === overTask._id);
    }

    const reordered: { id: string; order: number; status: string }[] = [];
    columnTasks.forEach((t, i) => {
      const order = i >= newIndex ? i + 1 : i;
      reordered.push({ id: t._id, order, status: newStatus });
    });
    reordered.push({ id: activeTask._id, order: newIndex, status: newStatus });

    reorderTasks(reordered);
  };

  const handleAddTask = async () => {
    if (!newTitle.trim()) return;
    await createTask({ title: newTitle.trim(), priority: newPriority });
    setNewTitle('');
    setShowAddForm(false);
    toast.success('任务已添加');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">任务看板</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={18} />
            添加任务
          </button>
        </div>
      </div>

      {showAddForm && (
        <div className="card p-4 flex items-center gap-3">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
            className="input-field flex-1"
            placeholder="任务标题..."
            autoFocus
          />
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value as any)}
            className="input-field w-28"
          >
            <option value="high">高优先级</option>
            <option value="medium">中优先级</option>
            <option value="low">低优先级</option>
          </select>
          <button onClick={handleAddTask} className="btn-primary px-4">添加</button>
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
        <div className="grid lg:grid-cols-3 gap-6">
          {columns.map((col) => {
            const columnTasks = getColumnTasks(col.id);

            return (
              <div key={col.id} className={`rounded-3xl p-4 ${col.color}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    {col.id === 'todo' && <AlertCircle size={18} className="text-gray-500" />}
                    {col.id === 'in-progress' && <Clock size={18} className="text-deep-500" />}
                    {col.id === 'done' && <CheckCircle2 size={18} className="text-mint-500" />}
                    <h3 className="font-semibold text-gray-900 dark:text-white">{col.title}</h3>
                    <span className="text-xs bg-white dark:bg-gray-700 px-2 py-0.5 rounded-full text-gray-500">
                      {columnTasks.length}
                    </span>
                  </div>
                </div>

                <SortableContext
                  items={[...columnTasks.map(t => t._id), col.id]}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2 min-h-[200px]">
                    <AnimatePresence>
                      {columnTasks.map((task) => (
                        <SortableTaskCard key={task._id} task={task} />
                      ))}
                    </AnimatePresence>
                    {/* Drop zone */}
                    <div
                      id={col.id}
                      className="h-16 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 flex items-center justify-center text-xs text-gray-400"
                    >
                      拖拽任务到这里
                    </div>
                  </div>
                </SortableContext>
              </div>
            );
          })}
        </div>
      </DndContext>
    </div>
  );
}
