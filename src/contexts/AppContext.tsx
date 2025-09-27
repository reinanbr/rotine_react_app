/**
 * Context para gerenciamento global do estado da aplicação
 * Gerencia configurações, tema e estado global das tarefas
 */

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { UserSettings, Task, WeekDay, TaskCategory, TaskPriority } from '../types';
import databaseService from '../services/DatabaseService';
import notificationService from '../services/NotificationService';

// Tipos para o estado global
interface AppState {
  isInitialized: boolean;
  settings: UserSettings | null;
  currentWeek: Date;
  selectedWeekDay: WeekDay;
  tasks: Task[];
  loading: boolean;
  error: string | null;
}

// Tipos para as ações
type AppAction = 
  | { type: 'INITIALIZE_START' }
  | { type: 'INITIALIZE_SUCCESS'; payload: { settings: UserSettings } }
  | { type: 'INITIALIZE_ERROR'; payload: string }
  | { type: 'SET_SETTINGS'; payload: UserSettings }
  | { type: 'SET_SELECTED_WEEK_DAY'; payload: WeekDay }
  | { type: 'SET_CURRENT_WEEK'; payload: Date }
  | { type: 'SET_TASKS'; payload: Task[] }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: { id: string; updates: Partial<Task> } }
  | { type: 'REMOVE_TASK'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_ERROR' };

// Interface para o contexto
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  
  // Actions/Helper functions
  initializeApp: () => Promise<void>;
  updateSettings: (settings: Partial<UserSettings>) => Promise<boolean>;
  changeSelectedDay: (day: WeekDay) => void;
  navigateWeek: (direction: 'prev' | 'next') => void;
  
  // Computed values
  getCurrentWeekDays: () => Date[];
  getTasksForDay: (day: WeekDay) => Task[];
  getWeekProgress: () => number;
  getTotalTasksThisWeek: () => number;
  getCompletedTasksThisWeek: () => number;
}

// Estado inicial
const initialState: AppState = {
  isInitialized: false,
  settings: null,
  currentWeek: new Date(),
  selectedWeekDay: new Date().getDay() as WeekDay,
  tasks: [],
  loading: false,
  error: null,
};

// Reducer para gerenciar o estado
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'INITIALIZE_START':
      return {
        ...state,
        loading: true,
        error: null,
      };

    case 'INITIALIZE_SUCCESS':
      return {
        ...state,
        isInitialized: true,
        settings: action.payload.settings,
        loading: false,
        error: null,
      };

    case 'INITIALIZE_ERROR':
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    case 'SET_SETTINGS':
      return {
        ...state,
        settings: action.payload,
      };

    case 'SET_SELECTED_WEEK_DAY':
      return {
        ...state,
        selectedWeekDay: action.payload,
      };

    case 'SET_CURRENT_WEEK':
      return {
        ...state,
        currentWeek: action.payload,
      };

    case 'SET_TASKS':
      return {
        ...state,
        tasks: action.payload,
      };

    case 'ADD_TASK':
      return {
        ...state,
        tasks: [...state.tasks, action.payload],
      };

    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload.id
            ? { ...task, ...action.payload.updates }
            : task
        ),
      };

    case 'REMOVE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.payload),
      };

    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };

    default:
      return state;
  }
};

// Criar o contexto
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider do contexto
interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  /**
   * Inicializa a aplicação
   */
  const initializeApp = async (): Promise<void> => {
    dispatch({ type: 'INITIALIZE_START' });

    try {
      // Inicializa o banco de dados
      await databaseService.init();
      
      // Inicializa o serviço de notificações
      await notificationService.init();
      
      // Carrega as configurações do usuário
      const settingsResult = await databaseService.getUserSettings();
      
      if (settingsResult.success && settingsResult.data) {
        dispatch({ 
          type: 'INITIALIZE_SUCCESS', 
          payload: { settings: settingsResult.data } 
        });
        
        // Configura notificação motivacional diária
        await notificationService.scheduleDailyMotivation();
      } else {
        throw new Error(settingsResult.error || 'Erro ao carregar configurações');
      }
    } catch (error) {
      console.error('Erro ao inicializar aplicação:', error);
      dispatch({ 
        type: 'INITIALIZE_ERROR', 
        payload: error instanceof Error ? error.message : 'Erro desconhecido' 
      });
    }
  };

  /**
   * Atualiza as configurações do usuário
   */
  const updateSettings = async (newSettings: Partial<UserSettings>): Promise<boolean> => {
    if (!state.settings) return false;

    try {
      const updatedSettings: UserSettings = {
        ...state.settings,
        ...newSettings,
      };

      // Aqui seria chamado um método do databaseService.updateUserSettings()
      // Por simplicidade, apenas atualizamos o estado local
      dispatch({ type: 'SET_SETTINGS', payload: updatedSettings });
      
      return true;
    } catch (error) {
      console.error('Erro ao atualizar configurações:', error);
      dispatch({ 
        type: 'SET_ERROR', 
        payload: 'Erro ao salvar configurações' 
      });
      return false;
    }
  };

  /**
   * Muda o dia selecionado
   */
  const changeSelectedDay = (day: WeekDay): void => {
    dispatch({ type: 'SET_SELECTED_WEEK_DAY', payload: day });
  };

  /**
   * Navega entre semanas
   */
  const navigateWeek = (direction: 'prev' | 'next'): void => {
    const currentWeek = new Date(state.currentWeek);
    const daysToAdd = direction === 'next' ? 7 : -7;
    
    currentWeek.setDate(currentWeek.getDate() + daysToAdd);
    dispatch({ type: 'SET_CURRENT_WEEK', payload: currentWeek });
  };

  /**
   * Retorna array com os 7 dias da semana atual
   */
  const getCurrentWeekDays = (): Date[] => {
    const weekStart = getWeekStart(state.currentWeek, state.settings?.weekStartsOn || WeekDay.MONDAY);
    const days: Date[] = [];
    
    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart);
      day.setDate(weekStart.getDate() + i);
      days.push(day);
    }
    
    return days;
  };

  /**
   * Retorna tarefas para um dia específico
   */
  const getTasksForDay = (day: WeekDay): Task[] => {
    return state.tasks.filter(task => task.weekDay === day);
  };

  /**
   * Calcula o progresso semanal (% de tarefas concluídas)
   */
  const getWeekProgress = (): number => {
    const totalTasks = state.tasks.length;
    if (totalTasks === 0) return 0;
    
    const completedTasks = state.tasks.filter(
      task => task.status === 'completed'
    ).length;
    
    return Math.round((completedTasks / totalTasks) * 100);
  };

  /**
   * Retorna total de tarefas da semana
   */
  const getTotalTasksThisWeek = (): number => {
    return state.tasks.length;
  };

  /**
   * Retorna total de tarefas concluídas da semana
   */
  const getCompletedTasksThisWeek = (): number => {
    return state.tasks.filter(task => task.status === 'completed').length;
  };

  // Helper function para calcular início da semana
  const getWeekStart = (date: Date, weekStartsOn: WeekDay): Date => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = day - weekStartsOn;
    d.setDate(d.getDate() - diff);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  // Inicializa a aplicação quando o componente monta
  useEffect(() => {
    if (!state.isInitialized && !state.loading) {
      initializeApp();
    }
  }, [state.isInitialized, state.loading]);

  // Valor do contexto
  const contextValue: AppContextType = {
    state,
    dispatch,
    
    // Actions
    initializeApp,
    updateSettings,
    changeSelectedDay,
    navigateWeek,
    
    // Computed values
    getCurrentWeekDays,
    getTasksForDay,
    getWeekProgress,
    getTotalTasksThisWeek,
    getCompletedTasksThisWeek,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

// Hook para usar o contexto
export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp deve ser usado dentro de um AppProvider');
  }
  return context;
};

export default AppContext;
