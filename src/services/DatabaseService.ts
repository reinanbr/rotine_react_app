/**
 * Serviço de banco de dados SQLite para gerenciamento de tarefas
 * Utiliza expo-sqlite para persistência local de dados
 */

import * as SQLite from 'expo-sqlite';
import { 
  Task, 
  TaskStatus, 
  TaskPriority, 
  TaskCategory, 
  WeekDay, 
  UserSettings,
  DatabaseResult,
  DayStatistics,
  WeekStatistics
} from '../types';

// Nome do banco de dados
const DATABASE_NAME = 'weekly_routine.db';

// Versão do banco de dados para controle de migração
const DATABASE_VERSION = 1;

class DatabaseService {
  private db: SQLite.WebSQLDatabase | null = null;

  /**
   * Inicializa a conexão com o banco de dados
   */
  async init(): Promise<void> {
    try {
      this.db = SQLite.openDatabase(DATABASE_NAME);
      await this.createTables();
      await this.insertDefaultSettings();
    } catch (error) {
      console.error('Erro ao inicializar banco de dados:', error);
      throw error;
    }
  }

  /**
   * Cria as tabelas necessárias no banco de dados
   */
  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database não inicializado');

    return new Promise((resolve, reject) => {
      this.db!.transaction(
        tx => {
          // Tabela de tarefas
          tx.executeSql(`
            CREATE TABLE IF NOT EXISTS tasks (
              id TEXT PRIMARY KEY,
              title TEXT NOT NULL,
              description TEXT,
              status TEXT NOT NULL,
              priority TEXT NOT NULL,
              category TEXT NOT NULL,
              week_day INTEGER NOT NULL,
              scheduled_time TEXT,
              estimated_duration INTEGER,
              reminder_enabled INTEGER NOT NULL DEFAULT 0,
              reminder_time TEXT,
              created_at INTEGER NOT NULL,
              updated_at INTEGER NOT NULL,
              completed_at INTEGER,
              tags TEXT
            );
          `);

          // Tabela de configurações
          tx.executeSql(`
            CREATE TABLE IF NOT EXISTS user_settings (
              id INTEGER PRIMARY KEY,
              theme TEXT NOT NULL DEFAULT 'auto',
              notifications_enabled INTEGER NOT NULL DEFAULT 1,
              default_reminder_time TEXT NOT NULL DEFAULT '09:00',
              week_starts_on INTEGER NOT NULL DEFAULT 1,
              working_days TEXT NOT NULL DEFAULT '[1,2,3,4,5]',
              daily_goal_tasks INTEGER NOT NULL DEFAULT 5,
              language TEXT NOT NULL DEFAULT 'pt-BR',
              time_format TEXT NOT NULL DEFAULT '24h'
            );
          `);

          // Tabela de estatísticas diárias (cache)
          tx.executeSql(`
            CREATE TABLE IF NOT EXISTS daily_statistics (
              date TEXT PRIMARY KEY,
              week_day INTEGER NOT NULL,
              total_tasks INTEGER NOT NULL,
              completed_tasks INTEGER NOT NULL,
              pending_tasks INTEGER NOT NULL,
              overdue_tasks INTEGER NOT NULL,
              completion_rate REAL NOT NULL,
              category_breakdown TEXT NOT NULL,
              priority_breakdown TEXT NOT NULL,
              updated_at INTEGER NOT NULL
            );
          `);

          // Índices para melhor performance
          tx.executeSql(`CREATE INDEX IF NOT EXISTS idx_tasks_week_day ON tasks(week_day);`);
          tx.executeSql(`CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);`);
          tx.executeSql(`CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at);`);
          tx.executeSql(`CREATE INDEX IF NOT EXISTS idx_daily_stats_date ON daily_statistics(date);`);
        },
        error => {
          console.error('Erro ao criar tabelas:', error);
          reject(error);
        },
        () => {
          resolve();
        }
      );
    });
  }

  /**
   * Insere configurações padrão se não existirem
   */
  private async insertDefaultSettings(): Promise<void> {
    if (!this.db) throw new Error('Database não inicializado');

    return new Promise((resolve, reject) => {
      this.db!.transaction(
        tx => {
          tx.executeSql(
            'SELECT COUNT(*) as count FROM user_settings',
            [],
            (_, result) => {
              if (result.rows.item(0).count === 0) {
                tx.executeSql(`
                  INSERT INTO user_settings (
                    theme, notifications_enabled, default_reminder_time,
                    week_starts_on, working_days, daily_goal_tasks, language, time_format
                  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `, ['auto', 1, '09:00', 1, JSON.stringify([1,2,3,4,5]), 5, 'pt-BR', '24h']);
              }
            }
          );
        },
        error => {
          console.error('Erro ao inserir configurações padrão:', error);
          reject(error);
        },
        () => {
          resolve();
        }
      );
    });
  }

  // =============== OPERAÇÕES COM TAREFAS ===============

  /**
   * Cria uma nova tarefa
   */
  async createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<DatabaseResult<Task>> {
    if (!this.db) throw new Error('Database não inicializado');

    const id = `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = Date.now();
    
    const newTask: Task = {
      ...task,
      id,
      createdAt: new Date(now),
      updatedAt: new Date(now)
    };

    return new Promise((resolve) => {
      this.db!.transaction(
        tx => {
          tx.executeSql(`
            INSERT INTO tasks (
              id, title, description, status, priority, category, week_day,
              scheduled_time, estimated_duration, reminder_enabled, reminder_time,
              created_at, updated_at, completed_at, tags
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            newTask.id,
            newTask.title,
            newTask.description || null,
            newTask.status,
            newTask.priority,
            newTask.category,
            newTask.weekDay,
            newTask.scheduledTime || null,
            newTask.estimatedDuration || null,
            newTask.reminderEnabled ? 1 : 0,
            newTask.reminderTime || null,
            now,
            now,
            newTask.completedAt ? newTask.completedAt.getTime() : null,
            newTask.tags ? JSON.stringify(newTask.tags) : null
          ]);
        },
        error => {
          console.error('Erro ao criar tarefa:', error);
          resolve({ success: false, error: error.message });
        },
        () => {
          resolve({ success: true, data: newTask });
        }
      );
    });
  }

  /**
   * Busca tarefas por dia da semana
   */
  async getTasksByWeekDay(weekDay: WeekDay): Promise<DatabaseResult<Task[]>> {
    if (!this.db) throw new Error('Database não inicializado');

    return new Promise((resolve) => {
      this.db!.transaction(
        tx => {
          tx.executeSql(
            'SELECT * FROM tasks WHERE week_day = ? ORDER BY scheduled_time ASC, created_at ASC',
            [weekDay],
            (_, result) => {
              const tasks: Task[] = [];
              for (let i = 0; i < result.rows.length; i++) {
                const row = result.rows.item(i);
                tasks.push(this.parseTaskFromDB(row));
              }
              resolve({ success: true, data: tasks });
            }
          );
        },
        error => {
          console.error('Erro ao buscar tarefas por dia:', error);
          resolve({ success: false, error: error.message });
        }
      );
    });
  }

  /**
   * Atualiza o status de uma tarefa
   */
  async updateTaskStatus(taskId: string, status: TaskStatus): Promise<DatabaseResult<boolean>> {
    if (!this.db) throw new Error('Database não inicializado');

    const now = Date.now();
    const completedAt = status === TaskStatus.COMPLETED ? now : null;

    return new Promise((resolve) => {
      this.db!.transaction(
        tx => {
          tx.executeSql(
            'UPDATE tasks SET status = ?, completed_at = ?, updated_at = ? WHERE id = ?',
            [status, completedAt, now, taskId],
            (_, result) => {
              resolve({ success: true, data: result.rowsAffected > 0 });
            }
          );
        },
        error => {
          console.error('Erro ao atualizar status da tarefa:', error);
          resolve({ success: false, error: error.message });
        }
      );
    });
  }

  /**
   * Deleta uma tarefa
   */
  async deleteTask(taskId: string): Promise<DatabaseResult<boolean>> {
    if (!this.db) throw new Error('Database não inicializado');

    return new Promise((resolve) => {
      this.db!.transaction(
        tx => {
          tx.executeSql(
            'DELETE FROM tasks WHERE id = ?',
            [taskId],
            (_, result) => {
              resolve({ success: true, data: result.rowsAffected > 0 });
            }
          );
        },
        error => {
          console.error('Erro ao deletar tarefa:', error);
          resolve({ success: false, error: error.message });
        }
      );
    });
  }

  // =============== OPERAÇÕES COM ESTATÍSTICAS ===============

  /**
   * Calcula estatísticas de um dia específico
   */
  async calculateDayStatistics(date: string): Promise<DatabaseResult<DayStatistics>> {
    if (!this.db) throw new Error('Database não inicializado');

    const weekDay = new Date(date).getDay() as WeekDay;

    return new Promise((resolve) => {
      this.db!.transaction(
        tx => {
          tx.executeSql(`
            SELECT 
              status,
              category,
              priority,
              COUNT(*) as count
            FROM tasks 
            WHERE DATE(created_at/1000, 'unixepoch') <= ? 
              AND (completed_at IS NULL OR DATE(completed_at/1000, 'unixepoch') <= ?)
            GROUP BY status, category, priority
          `, [date, date], (_, result) => {
            const stats = this.processStatisticsData(result, date, weekDay);
            resolve({ success: true, data: stats });
          });
        },
        error => {
          console.error('Erro ao calcular estatísticas do dia:', error);
          resolve({ success: false, error: error.message });
        }
      );
    });
  }

  // =============== OPERAÇÕES COM CONFIGURAÇÕES ===============

  /**
   * Busca configurações do usuário
   */
  async getUserSettings(): Promise<DatabaseResult<UserSettings>> {
    if (!this.db) throw new Error('Database não inicializado');

    return new Promise((resolve) => {
      this.db!.transaction(
        tx => {
          tx.executeSql(
            'SELECT * FROM user_settings LIMIT 1',
            [],
            (_, result) => {
              if (result.rows.length > 0) {
                const row = result.rows.item(0);
                const settings: UserSettings = {
                  theme: row.theme,
                  notificationsEnabled: row.notifications_enabled === 1,
                  defaultReminderTime: row.default_reminder_time,
                  weekStartsOn: row.week_starts_on,
                  workingDays: JSON.parse(row.working_days),
                  dailyGoalTasks: row.daily_goal_tasks,
                  language: row.language,
                  timeFormat: row.time_format
                };
                resolve({ success: true, data: settings });
              } else {
                resolve({ success: false, error: 'Configurações não encontradas' });
              }
            }
          );
        },
        error => {
          console.error('Erro ao buscar configurações:', error);
          resolve({ success: false, error: error.message });
        }
      );
    });
  }

  // =============== MÉTODOS AUXILIARES ===============

  /**
   * Converte dados do banco para objeto Task
   */
  private parseTaskFromDB(row: any): Task {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status as TaskStatus,
      priority: row.priority as TaskPriority,
      category: row.category as TaskCategory,
      weekDay: row.week_day as WeekDay,
      scheduledTime: row.scheduled_time,
      estimatedDuration: row.estimated_duration,
      reminderEnabled: row.reminder_enabled === 1,
      reminderTime: row.reminder_time,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
      tags: row.tags ? JSON.parse(row.tags) : undefined
    };
  }

  /**
   * Processa dados brutos para estatísticas
   */
  private processStatisticsData(result: any, date: string, weekDay: WeekDay): DayStatistics {
    let totalTasks = 0;
    let completedTasks = 0;
    let pendingTasks = 0;
    let overdueTasks = 0;

    const categoryBreakdown: Record<TaskCategory, number> = {} as Record<TaskCategory, number>;
    const priorityBreakdown: Record<TaskPriority, number> = {} as Record<TaskPriority, number>;

    // Inicializa contadores
    Object.values(TaskCategory).forEach(cat => categoryBreakdown[cat] = 0);
    Object.values(TaskPriority).forEach(pri => priorityBreakdown[pri] = 0);

    for (let i = 0; i < result.rows.length; i++) {
      const row = result.rows.item(i);
      const count = row.count;
      
      totalTasks += count;
      
      switch (row.status) {
        case TaskStatus.COMPLETED:
          completedTasks += count;
          break;
        case TaskStatus.PENDING:
          pendingTasks += count;
          break;
        case TaskStatus.OVERDUE:
          overdueTasks += count;
          break;
      }

      categoryBreakdown[row.category as TaskCategory] += count;
      priorityBreakdown[row.priority as TaskPriority] += count;
    }

    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    return {
      date,
      weekDay,
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
      completionRate,
      categoryBreakdown,
      priorityBreakdown
    };
  }
}

// Instância singleton do serviço
const databaseService = new DatabaseService();

export default databaseService;
