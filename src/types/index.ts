/**
 * Tipos base para o sistema de tarefas da rotina semanal
 */

// Enum para status das tarefas
export enum TaskStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled'
}

// Enum para prioridade das tarefas
export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

// Enum para categorias de tarefas
export enum TaskCategory {
  WORK = 'work',
  PERSONAL = 'personal',
  HEALTH = 'health',
  EDUCATION = 'education',
  FINANCE = 'finance',
  SOCIAL = 'social',
  HOME = 'home',
  OTHER = 'other'
}

// Enum para dias da semana
export enum WeekDay {
  SUNDAY = 0,
  MONDAY = 1,
  TUESDAY = 2,
  WEDNESDAY = 3,
  THURSDAY = 4,
  FRIDAY = 5,
  SATURDAY = 6
}

// Interface principal para uma tarefa
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: TaskCategory;
  weekDay: WeekDay;
  scheduledTime?: string; // HH:mm format
  estimatedDuration?: number; // em minutos
  reminderEnabled: boolean;
  reminderTime?: string; // HH:mm format
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  tags?: string[];
}

// Interface para estatísticas diárias
export interface DayStatistics {
  date: string; // YYYY-MM-DD
  weekDay: WeekDay;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  completionRate: number; // percentage
  categoryBreakdown: Record<TaskCategory, number>;
  priorityBreakdown: Record<TaskPriority, number>;
}

// Interface para estatísticas semanais
export interface WeekStatistics {
  weekStart: string; // YYYY-MM-DD
  weekEnd: string; // YYYY-MM-DD
  dailyStats: DayStatistics[];
  totalTasks: number;
  completedTasks: number;
  averageCompletionRate: number;
  mostProductiveDay: WeekDay;
  topCategory: TaskCategory;
  streakDays: number; // dias consecutivos com pelo menos 1 tarefa completada
}

// Interface para configurações do usuário
export interface UserSettings {
  theme: 'light' | 'dark' | 'auto';
  notificationsEnabled: boolean;
  defaultReminderTime: string; // HH:mm
  weekStartsOn: WeekDay;
  workingDays: WeekDay[];
  dailyGoalTasks: number;
  language: string;
  timeFormat: '12h' | '24h';
}

// Interface para notificações
export interface NotificationConfig {
  id: string;
  taskId: string;
  title: string;
  body: string;
  scheduledTime: Date;
  isActive: boolean;
  type: 'reminder' | 'deadline' | 'motivation';
}

// Interface para filtros de tarefas
export interface TaskFilter {
  status?: TaskStatus[];
  priority?: TaskPriority[];
  category?: TaskCategory[];
  weekDay?: WeekDay[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  searchText?: string;
}

// Interface para ordenação de tarefas
export interface TaskSort {
  field: 'title' | 'priority' | 'scheduledTime' | 'createdAt' | 'category';
  direction: 'asc' | 'desc';
}

// Tipos para navegação entre telas
export type RootStackParamList = {
  Home: undefined;
  TaskList: { weekDay?: WeekDay };
  TaskDetail: { taskId: string };
  TaskCreate: { weekDay?: WeekDay };
  Statistics: undefined;
  Settings: undefined;
};

// Interface para props de componentes de tela
export interface ScreenProps {
  navigation: any; // Navigation object from React Navigation
  route: any; // Route object from React Navigation
}

// Interface para resultado de operações do banco de dados
export interface DatabaseResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Interface para backup/export de dados
export interface ExportData {
  version: string;
  exportDate: Date;
  tasks: Task[];
  settings: UserSettings;
  statistics: WeekStatistics[];
}

export default {
  TaskStatus,
  TaskPriority,
  TaskCategory,
  WeekDay
};
