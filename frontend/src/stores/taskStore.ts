import { create } from 'zustand';
import { Task, Subtask } from '../types';
import { tasksAPI } from '../services/api';

interface TaskState {
  tasks: Task[];
  currentTask: Task | null;
  subtasks: Subtask[];
  isLoading: boolean;
  filter: {
    status: string;
    tag: string;
    priority: string;
    search: string;
    sort: string;
  };
  fetchTasks: () => Promise<void>;
  fetchTask: (id: string) => Promise<void>;
  createTask: (data: any) => Promise<void>;
  updateTask: (id: string, data: any) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  updateTaskStatus: (id: string, status: string) => Promise<void>;
  reorderTasks: (tasks: { id: string; order: number; status: string }[]) => Promise<void>;
  batchOperation: (ids: string[], action: string) => Promise<void>;
  setFilter: (filter: Partial<TaskState['filter']>) => void;
  // Subtasks
  fetchSubtasks: (taskId: string) => Promise<void>;
  createSubtask: (taskId: string, data: any) => Promise<void>;
  updateSubtask: (taskId: string, subtaskId: string, data: any) => Promise<void>;
  deleteSubtask: (taskId: string, subtaskId: string) => Promise<void>;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  currentTask: null,
  subtasks: [],
  isLoading: false,
  filter: {
    status: 'all',
    tag: 'all',
    priority: 'all',
    search: '',
    sort: 'order',
  },

  fetchTasks: async () => {
    set({ isLoading: true });
    try {
      const { filter } = get();
      const params: any = {};
      if (filter.status !== 'all') params.status = filter.status;
      if (filter.tag !== 'all') params.tag = filter.tag;
      if (filter.priority !== 'all') params.priority = filter.priority;
      if (filter.search) params.search = filter.search;
      if (filter.sort !== 'order') params.sort = filter.sort;

      const { data } = await tasksAPI.getAll(params);
      set({ tasks: data.tasks, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchTask: async (id) => {
    const { data } = await tasksAPI.getOne(id);
    set({ currentTask: data.task, subtasks: data.subtasks || [] });
  },

  createTask: async (taskData) => {
    await tasksAPI.create(taskData);
    get().fetchTasks();
  },

  updateTask: async (id, taskData) => {
    await tasksAPI.update(id, taskData);
    get().fetchTasks();
  },

  deleteTask: async (id) => {
    await tasksAPI.delete(id);
    get().fetchTasks();
  },

  updateTaskStatus: async (id, status) => {
    await tasksAPI.updateStatus(id, status);
    get().fetchTasks();
  },

  reorderTasks: async (orderedTasks) => {
    set((state) => ({
      tasks: state.tasks.map((t) => {
        const found = orderedTasks.find((o) => o.id === t._id);
        return found ? { ...t, order: found.order, status: found.status as Task['status'] } : t;
      }),
    }));
    await tasksAPI.reorder(orderedTasks);
  },

  batchOperation: async (ids, action) => {
    await tasksAPI.batch(ids, action);
    get().fetchTasks();
  },

  setFilter: (newFilter) => {
    set((state) => ({
      filter: { ...state.filter, ...newFilter },
    }));
    get().fetchTasks();
  },

  fetchSubtasks: async (taskId) => {
    const { data } = await tasksAPI.getSubtasks(taskId);
    set({ subtasks: data.subtasks || [] });
  },

  createSubtask: async (taskId, subtaskData) => {
    await tasksAPI.createSubtask(taskId, subtaskData);
    get().fetchSubtasks(taskId);
  },

  updateSubtask: async (taskId, subtaskId, subtaskData) => {
    await tasksAPI.updateSubtask(taskId, subtaskId, subtaskData);
    get().fetchSubtasks(taskId);
  },

  deleteSubtask: async (taskId, subtaskId) => {
    await tasksAPI.deleteSubtask(taskId, subtaskId);
    get().fetchSubtasks(taskId);
  },
}));
