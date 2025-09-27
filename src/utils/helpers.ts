/**
 * Funções utilitárias para formatação e manipulação de dados
 */

import { TaskPriority, TaskCategory, TaskStatus, WeekDay } from '../types';

// =============== FORMATAÇÃO DE DATAS ===============

/**
 * Formata uma data para string legível
 */
export const formatDate = (date: Date, format: 'short' | 'long' | 'numeric' = 'short'): string => {
  const options: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: format === 'long' ? 'long' : format === 'short' ? 'short' : '2-digit',
    year: format === 'numeric' ? '2-digit' : 'numeric',
  };

  return date.toLocaleDateString('pt-BR', options);
};

/**
 * Formata horário para string
 */
export const formatTime = (time: string, format24h: boolean = true): string => {
  const [hours, minutes] = time.split(':');
  
  if (format24h) {
    return `${hours}:${minutes}`;
  }
  
  const hour24 = parseInt(hours);
  const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  
  return `${hour12}:${minutes} ${period}`;
};

/**
 * Retorna o nome do dia da semana
 */
export const getWeekDayName = (weekDay: WeekDay, format: 'short' | 'long' = 'long'): string => {
  const names = {
    [WeekDay.SUNDAY]: { short: 'Dom', long: 'Domingo' },
    [WeekDay.MONDAY]: { short: 'Seg', long: 'Segunda' },
    [WeekDay.TUESDAY]: { short: 'Ter', long: 'Terça' },
    [WeekDay.WEDNESDAY]: { short: 'Qua', long: 'Quarta' },
    [WeekDay.THURSDAY]: { short: 'Qui', long: 'Quinta' },
    [WeekDay.FRIDAY]: { short: 'Sex', long: 'Sexta' },
    [WeekDay.SATURDAY]: { short: 'Sáb', long: 'Sábado' },
  };

  return names[weekDay][format];
};

/**
 * Calcula diferença em dias entre duas datas
 */
export const getDaysDifference = (date1: Date, date2: Date): number => {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.floor((date2.getTime() - date1.getTime()) / msPerDay);
};

/**
 * Retorna o início da semana para uma data específica
 */
export const getWeekStart = (date: Date, weekStartsOn: WeekDay = WeekDay.MONDAY): Date => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day < weekStartsOn ? 7 : 0) + day - weekStartsOn;
  
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  
  return d;
};

/**
 * Retorna array com os 7 dias de uma semana
 */
export const getWeekDays = (weekStart: Date): Date[] => {
  const days: Date[] = [];
  
  for (let i = 0; i < 7; i++) {
    const day = new Date(weekStart);
    day.setDate(weekStart.getDate() + i);
    days.push(day);
  }
  
  return days;
};

// =============== FORMATAÇÃO DE TAREFAS ===============

/**
 * Retorna cor baseada na prioridade
 */
export const getPriorityColor = (priority: TaskPriority): string => {
  const colors = {
    [TaskPriority.LOW]: '#4CAF50',
    [TaskPriority.MEDIUM]: '#FF9800', 
    [TaskPriority.HIGH]: '#FF5722',
    [TaskPriority.CRITICAL]: '#F44336',
  };
  
  return colors[priority];
};

/**
 * Retorna texto da prioridade formatado
 */
export const getPriorityText = (priority: TaskPriority): string => {
  const texts = {
    [TaskPriority.LOW]: 'Baixa',
    [TaskPriority.MEDIUM]: 'Média',
    [TaskPriority.HIGH]: 'Alta',
    [TaskPriority.CRITICAL]: 'Crítica',
  };
  
  return texts[priority];
};

/**
 * Retorna cor baseada no status
 */
export const getStatusColor = (status: TaskStatus): string => {
  const colors = {
    [TaskStatus.PENDING]: '#FF9800',
    [TaskStatus.COMPLETED]: '#4CAF50',
    [TaskStatus.OVERDUE]: '#F44336',
    [TaskStatus.CANCELLED]: '#9E9E9E',
  };
  
  return colors[status];
};

/**
 * Retorna texto do status formatado
 */
export const getStatusText = (status: TaskStatus): string => {
  const texts = {
    [TaskStatus.PENDING]: 'Pendente',
    [TaskStatus.COMPLETED]: 'Concluída',
    [TaskStatus.OVERDUE]: 'Atrasada',
    [TaskStatus.CANCELLED]: 'Cancelada',
  };
  
  return texts[status];
};

/**
 * Retorna nome da categoria formatado
 */
export const getCategoryText = (category: TaskCategory): string => {
  const texts = {
    [TaskCategory.WORK]: 'Trabalho',
    [TaskCategory.PERSONAL]: 'Pessoal',
    [TaskCategory.HEALTH]: 'Saúde',
    [TaskCategory.EDUCATION]: 'Educação',
    [TaskCategory.FINANCE]: 'Financeiro',
    [TaskCategory.SOCIAL]: 'Social',
    [TaskCategory.HOME]: 'Casa',
    [TaskCategory.OTHER]: 'Outros',
  };
  
  return texts[category];
};

/**
 * Retorna ícone para a categoria
 */
export const getCategoryIcon = (category: TaskCategory): string => {
  const icons = {
    [TaskCategory.WORK]: 'work',
    [TaskCategory.PERSONAL]: 'person',
    [TaskCategory.HEALTH]: 'local-hospital',
    [TaskCategory.EDUCATION]: 'school',
    [TaskCategory.FINANCE]: 'attach-money',
    [TaskCategory.SOCIAL]: 'people',
    [TaskCategory.HOME]: 'home',
    [TaskCategory.OTHER]: 'category',
  };
  
  return icons[category];
};

// =============== VALIDAÇÃO ===============

/**
 * Valida formato de horário HH:mm
 */
export const isValidTime = (time: string): boolean => {
  const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(time);
};

/**
 * Valida se uma string não está vazia
 */
export const isNotEmpty = (value: string): boolean => {
  return value.trim().length > 0;
};

/**
 * Valida duração em minutos
 */
export const isValidDuration = (duration: number): boolean => {
  return duration > 0 && duration <= 1440; // Máximo 24 horas
};

// =============== CÁLCULOS ===============

/**
 * Calcula porcentagem de conclusão
 */
export const calculateCompletionRate = (completed: number, total: number): number => {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
};

/**
 * Converte duração em minutos para texto legível
 */
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes}min`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  
  return `${hours}h ${remainingMinutes}min`;
};

/**
 * Gera ID único para tarefas
 */
export const generateTaskId = (): string => {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 8);
  return `task_${timestamp}_${randomStr}`;
};

// =============== ORDENAÇÃO ===============

/**
 * Compara duas tarefas por prioridade (maior para menor)
 */
export const comparePriority = (a: TaskPriority, b: TaskPriority): number => {
  const priorityOrder = {
    [TaskPriority.CRITICAL]: 4,
    [TaskPriority.HIGH]: 3,
    [TaskPriority.MEDIUM]: 2,
    [TaskPriority.LOW]: 1,
  };
  
  return priorityOrder[b] - priorityOrder[a];
};

/**
 * Compara dois horários no formato HH:mm
 */
export const compareTime = (a: string, b: string): number => {
  const timeA = a.split(':').map(Number);
  const timeB = b.split(':').map(Number);
  
  const minutesA = timeA[0] * 60 + timeA[1];
  const minutesB = timeB[0] * 60 + timeB[1];
  
  return minutesA - minutesB;
};

// =============== CONSTANTES ÚTEIS ===============

/**
 * Cores padrão da aplicação
 */
export const APP_COLORS = {
  primary: '#6200EA',
  primaryLight: '#BB86FC',
  secondary: '#03DAC6',
  background: '#F5F5F5',
  surface: '#FFFFFF',
  error: '#F44336',
  success: '#4CAF50',
  warning: '#FF9800',
  info: '#2196F3',
  text: '#333333',
  textSecondary: '#666666',
  disabled: '#9E9E9E',
};

/**
 * Mensagens motivacionais
 */
export const MOTIVATIONAL_MESSAGES = [
  'Você está indo muito bem! Continue assim! 🌟',
  'Cada tarefa concluída é um passo em direção aos seus objetivos! 🎯',
  'Sua organização faz toda a diferença! 📋',
  'Mantenha o foco, você consegue! 💪',
  'Pequenos progressos todos os dias levam a grandes resultados! ⭐',
  'Sua dedicação é inspiradora! Continue! 🚀',
  'Você está construindo ótimos hábitos! ✨',
  'Cada dia organizado é um investimento no seu futuro! 📈',
  'Parabéns por manter sua rotina em dia! 🏆',
  'Sua consistência vai te levar longe! 🌈',
];

/**
 * Dicas de produtividade
 */
export const PRODUCTIVITY_TIPS = [
  'Divida tarefas grandes em partes menores e mais gerenciáveis.',
  'Use a técnica Pomodoro: 25min de foco + 5min de pausa.',
  'Defina apenas 3 prioridades máximas por dia.',
  'Revise suas tarefas sempre no final do dia.',
  'Celebre suas conquistas, por menores que sejam.',
  'Elimine distrações durante seus horários de foco.',
  'Mantenha sua lista de tarefas sempre atualizada.',
  'Reserve tempo para planejamento semanal.',
  'Não se cobre tanto - progresso é melhor que perfeição.',
  'Use lembretes para não esquecer tarefas importantes.',
];
