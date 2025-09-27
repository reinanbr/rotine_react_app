/**
 * Hook personalizado para gerenciamento de tarefas
 * Fornece estado e operações para o sistema de tarefas da rotina semanal
 */

import { useState, useEffect, useCallback } from 'react';
import { 
  Task, 
  TaskStatus, 
  TaskPriority, 
  TaskCategory, 
  WeekDay,
  DatabaseResult,
  TaskFilter,
  TaskSort,
  DayStatistics
} from '../types';
import databaseService from '../services/DatabaseService';
import notificationService from '../services/NotificationService';

interface UseTasksReturn {
  // Estado
  tasks: Task[];
  loading: boolean;
  error: string | null;
  statistics: DayStatistics | null;
  
  // Operações CRUD
  createTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<boolean>;
  updateTaskStatus: (taskId: string, status: TaskStatus) => Promise<boolean>;
  deleteTask: (taskId: string) => Promise<boolean>;
  
  // Operações de busca e filtro
  loadTasksByWeekDay: (weekDay: WeekDay) => Promise<void>;
  filterTasks: (filter: TaskFilter) => Task[];
  sortTasks: (sort: TaskSort) => Task[];
  
  // Estatísticas
  loadDayStatistics: (date: string) => Promise<void>;
  
  // Utilitários
  refreshTasks: () => Promise<void>;
  clearError: () => void;
}

export const useTasks = (initialWeekDay?: WeekDay): UseTasksReturn => {
  // Estado local
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [statistics, setStatistics] = useState<DayStatistics | null>(null);

  /**
   * Carrega tarefas por dia da semana
   */
  const loadTasksByWeekDay = useCallback(async (weekDay: WeekDay): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await databaseService.getTasksByWeekDay(weekDay);
      
      if (result.success && result.data) {
        setTasks(result.data);
      } else {
        setError(result.error || 'Erro ao carregar tarefas');
        setTasks([]);
      }
    } catch (err) {
      setError('Erro inesperado ao carregar tarefas');
      setTasks([]);
      console.error('Erro no loadTasksByWeekDay:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Cria uma nova tarefa
   */
  const createTask = useCallback(async (
    taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      const result = await databaseService.createTask(taskData);
      
      if (result.success && result.data) {
        // Adiciona a nova tarefa à lista local
        setTasks(prevTasks => [...prevTasks, result.data!]);
        
        // Agenda notificações se necessário
        if (result.data.reminderEnabled) {
          await notificationService.scheduleTaskReminder(result.data);
        }
        
        if (result.data.scheduledTime) {
          await notificationService.scheduleTaskDeadline(result.data);
        }
        
        return true;
      } else {
        setError(result.error || 'Erro ao criar tarefa');
        return false;
      }
    } catch (err) {
      setError('Erro inesperado ao criar tarefa');
      console.error('Erro no createTask:', err);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Atualiza o status de uma tarefa
   */
  const updateTaskStatus = useCallback(async (
    taskId: string, 
    newStatus: TaskStatus
  ): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      const result = await databaseService.updateTaskStatus(taskId, newStatus);
      
      if (result.success) {
        // Atualiza a tarefa na lista local
        setTasks(prevTasks => 
          prevTasks.map(task => 
            task.id === taskId 
              ? { 
                  ...task, 
                  status: newStatus, 
                  updatedAt: new Date(),
                  completedAt: newStatus === TaskStatus.COMPLETED ? new Date() : undefined
                }
              : task
          )
        );
        
        // Envia notificação de parabéns se concluída
        if (newStatus === TaskStatus.COMPLETED) {
          const task = tasks.find(t => t.id === taskId);
          if (task) {
            await notificationService.sendImmediateNotification(
              '🎉 Tarefa Concluída!',
              `Parabéns! Você concluiu "${task.title}"`
            );
          }
        }
        
        return true;
      } else {
        setError(result.error || 'Erro ao atualizar status da tarefa');
        return false;
      }
    } catch (err) {
      setError('Erro inesperado ao atualizar tarefa');
      console.error('Erro no updateTaskStatus:', err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [tasks]);

  /**
   * Deleta uma tarefa
   */
  const deleteTask = useCallback(async (taskId: string): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      const result = await databaseService.deleteTask(taskId);
      
      if (result.success) {
        // Remove a tarefa da lista local
        setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
        
        // Cancela notificações relacionadas
        await notificationService.cancelTaskNotifications(taskId);
        
        return true;
      } else {
        setError(result.error || 'Erro ao deletar tarefa');
        return false;
      }
    } catch (err) {
      setError('Erro inesperado ao deletar tarefa');
      console.error('Erro no deleteTask:', err);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Filtra tarefas baseado nos critérios especificados
   */
  const filterTasks = useCallback((filter: TaskFilter): Task[] => {
    return tasks.filter(task => {
      // Filtro por status
      if (filter.status && !filter.status.includes(task.status)) {
        return false;
      }
      
      // Filtro por prioridade
      if (filter.priority && !filter.priority.includes(task.priority)) {
        return false;
      }
      
      // Filtro por categoria
      if (filter.category && !filter.category.includes(task.category)) {
        return false;
      }
      
      // Filtro por dia da semana
      if (filter.weekDay && !filter.weekDay.includes(task.weekDay)) {
        return false;
      }
      
      // Filtro por texto
      if (filter.searchText) {
        const searchLower = filter.searchText.toLowerCase();
        const titleMatch = task.title.toLowerCase().includes(searchLower);
        const descMatch = task.description?.toLowerCase().includes(searchLower) || false;
        const tagsMatch = task.tags?.some(tag => 
          tag.toLowerCase().includes(searchLower)
        ) || false;
        
        if (!titleMatch && !descMatch && !tagsMatch) {
          return false;
        }
      }
      
      // Filtro por intervalo de datas
      if (filter.dateRange) {
        const taskDate = task.createdAt;
        if (taskDate < filter.dateRange.start || taskDate > filter.dateRange.end) {
          return false;
        }
      }
      
      return true;
    });
  }, [tasks]);

  /**
   * Ordena tarefas baseado nos critérios especificados
   */
  const sortTasks = useCallback((sort: TaskSort): Task[] => {
    return [...tasks].sort((a, b) => {
      let comparison = 0;
      
      switch (sort.field) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
          
        case 'priority':
          const priorityOrder = {
            [TaskPriority.CRITICAL]: 4,
            [TaskPriority.HIGH]: 3,
            [TaskPriority.MEDIUM]: 2,
            [TaskPriority.LOW]: 1
          };
          comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
          break;
          
        case 'scheduledTime':
          const timeA = a.scheduledTime || '23:59';
          const timeB = b.scheduledTime || '23:59';
          comparison = timeA.localeCompare(timeB);
          break;
          
        case 'createdAt':
          comparison = a.createdAt.getTime() - b.createdAt.getTime();
          break;
          
        case 'category':
          comparison = a.category.localeCompare(b.category);
          break;
          
        default:
          comparison = 0;
      }
      
      return sort.direction === 'desc' ? -comparison : comparison;
    });
  }, [tasks]);

  /**
   * Carrega estatísticas de um dia específico
   */
  const loadDayStatistics = useCallback(async (date: string): Promise<void> => {
    try {
      const result = await databaseService.calculateDayStatistics(date);
      
      if (result.success && result.data) {
        setStatistics(result.data);
      } else {
        console.error('Erro ao carregar estatísticas:', result.error);
      }
    } catch (err) {
      console.error('Erro inesperado ao carregar estatísticas:', err);
    }
  }, []);

  /**
   * Recarrega as tarefas
   */
  const refreshTasks = useCallback(async (): Promise<void> => {
    if (initialWeekDay !== undefined) {
      await loadTasksByWeekDay(initialWeekDay);
    }
  }, [initialWeekDay, loadTasksByWeekDay]);

  /**
   * Limpa o estado de erro
   */
  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  // Efeito para carregar tarefas iniciais
  useEffect(() => {
    if (initialWeekDay !== undefined) {
      loadTasksByWeekDay(initialWeekDay);
    }
  }, [initialWeekDay, loadTasksByWeekDay]);

  return {
    // Estado
    tasks,
    loading,
    error,
    statistics,
    
    // Operações CRUD
    createTask,
    updateTaskStatus,
    deleteTask,
    
    // Operações de busca e filtro
    loadTasksByWeekDay,
    filterTasks,
    sortTasks,
    
    // Estatísticas
    loadDayStatistics,
    
    // Utilitários
    refreshTasks,
    clearError
  };
};
