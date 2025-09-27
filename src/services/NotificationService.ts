/**
 * Serviço de notificações para lembretes de tarefas
 * Utiliza expo-notifications para notificações locais
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Task, NotificationConfig } from '../types';

// Configuração padrão das notificações
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

class NotificationService {
  private isInitialized: boolean = false;

  /**
   * Inicializa o serviço de notificações
   */
  async init(): Promise<void> {
    try {
      // Solicita permissão para notificações
      const { status } = await Notifications.requestPermissionsAsync();
      
      if (status !== 'granted') {
        console.warn('Permissão para notificações negada');
        return;
      }

      // Configuração específica do Android
      if (Platform.OS === 'android') {
        await this.setupAndroidChannel();
      }

      this.isInitialized = true;
      console.log('Serviço de notificações inicializado com sucesso');
    } catch (error) {
      console.error('Erro ao inicializar serviço de notificações:', error);
      throw error;
    }
  }

  /**
   * Configura canal de notificação no Android
   */
  private async setupAndroidChannel(): Promise<void> {
    await Notifications.setNotificationChannelAsync('task-reminders', {
      name: 'Lembretes de Tarefas',
      description: 'Notificações para lembretes de tarefas da rotina semanal',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6200EA',
      sound: 'default',
    });

    await Notifications.setNotificationChannelAsync('task-deadlines', {
      name: 'Prazos de Tarefas',
      description: 'Notificações para prazos de tarefas importantes',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 500, 200, 500],
      lightColor: '#F44336',
      sound: 'default',
    });

    await Notifications.setNotificationChannelAsync('motivational', {
      name: 'Mensagens Motivacionais',
      description: 'Mensagens motivacionais e dicas de produtividade',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 200],
      lightColor: '#4CAF50',
      sound: 'default',
    });
  }

  /**
   * Agenda notificação para lembrete de tarefa
   */
  async scheduleTaskReminder(task: Task): Promise<string | null> {
    if (!this.isInitialized || !task.reminderEnabled || !task.reminderTime) {
      return null;
    }

    try {
      const triggerDate = this.calculateTriggerDate(task);
      
      if (!triggerDate || triggerDate <= new Date()) {
        console.warn('Data do lembrete é inválida ou no passado:', triggerDate);
        return null;
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Lembrete de Tarefa',
          body: `${this.getPriorityEmoji(task.priority)} ${task.title}`,
          data: {
            taskId: task.id,
            type: 'reminder',
          },
          sound: 'default',
          badge: 1,
        },
        trigger: {
          date: triggerDate,
          channelId: 'task-reminders',
        },
      });

      console.log(`Lembrete agendado para ${task.title} em ${triggerDate.toLocaleString()}`);
      return notificationId;
    } catch (error) {
      console.error('Erro ao agendar lembrete:', error);
      return null;
    }
  }

  /**
   * Agenda notificação para prazo de tarefa
   */
  async scheduleTaskDeadline(task: Task): Promise<string | null> {
    if (!this.isInitialized || !task.scheduledTime) {
      return null;
    }

    try {
      const deadline = this.calculateDeadlineDate(task);
      
      if (!deadline || deadline <= new Date()) {
        return null;
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🚨 Prazo de Tarefa',
          body: `⚠️ A tarefa "${task.title}" está próxima do horário programado!`,
          data: {
            taskId: task.id,
            type: 'deadline',
          },
          sound: 'default',
          badge: 1,
        },
        trigger: {
          date: deadline,
          channelId: 'task-deadlines',
        },
      });

      console.log(`Prazo agendado para ${task.title} em ${deadline.toLocaleString()}`);
      return notificationId;
    } catch (error) {
      console.error('Erro ao agendar prazo:', error);
      return null;
    }
  }

  /**
   * Envia notificação motivacional diária
   */
  async scheduleDailyMotivation(): Promise<void> {
    if (!this.isInitialized) return;

    try {
      // Agenda para 8:00 AM todos os dias
      const trigger = {
        hour: 8,
        minute: 0,
        repeats: true,
      };

      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🌟 Bom dia! Vamos começar o dia?',
          body: this.getRandomMotivationalMessage(),
          data: {
            type: 'motivation',
          },
          sound: 'default',
        },
        trigger: {
          ...trigger,
          channelId: 'motivational',
        },
      });

      console.log('Notificação motivacional diária configurada');
    } catch (error) {
      console.error('Erro ao configurar notificação motivacional:', error);
    }
  }

  /**
   * Cancela notificação específica
   */
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      console.log(`Notificação ${notificationId} cancelada`);
    } catch (error) {
      console.error('Erro ao cancelar notificação:', error);
    }
  }

  /**
   * Cancela todas as notificações de uma tarefa
   */
  async cancelTaskNotifications(taskId: string): Promise<void> {
    try {
      const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
      
      const taskNotifications = scheduledNotifications.filter(
        notification => notification.content.data?.taskId === taskId
      );

      for (const notification of taskNotifications) {
        await this.cancelNotification(notification.identifier);
      }

      console.log(`${taskNotifications.length} notificações canceladas para tarefa ${taskId}`);
    } catch (error) {
      console.error('Erro ao cancelar notificações da tarefa:', error);
    }
  }

  /**
   * Lista todas as notificações agendadas
   */
  async getScheduledNotifications(): Promise<NotificationConfig[]> {
    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      
      return notifications.map(notification => ({
        id: notification.identifier,
        taskId: notification.content.data?.taskId || '',
        title: notification.content.title || '',
        body: notification.content.body || '',
        scheduledTime: new Date(notification.trigger.date || 0),
        isActive: true,
        type: notification.content.data?.type || 'reminder'
      }));
    } catch (error) {
      console.error('Erro ao buscar notificações agendadas:', error);
      return [];
    }
  }

  /**
   * Envia notificação imediata
   */
  async sendImmediateNotification(
    title: string, 
    body: string, 
    data?: any
  ): Promise<void> {
    if (!this.isInitialized) return;

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: data || {},
          sound: 'default',
        },
        trigger: null, // Imediato
      });
    } catch (error) {
      console.error('Erro ao enviar notificação imediata:', error);
    }
  }

  // =============== MÉTODOS AUXILIARES ===============

  /**
   * Calcula data do lembrete baseado na tarefa
   */
  private calculateTriggerDate(task: Task): Date | null {
    if (!task.reminderTime) return null;

    const today = new Date();
    const [hours, minutes] = task.reminderTime.split(':').map(Number);
    
    // Calcula o próximo dia da semana correspondente
    const daysUntilTarget = this.getDaysUntilWeekday(task.weekDay);
    
    const triggerDate = new Date(today);
    triggerDate.setDate(today.getDate() + daysUntilTarget);
    triggerDate.setHours(hours, minutes, 0, 0);

    return triggerDate;
  }

  /**
   * Calcula data limite baseado na tarefa
   */
  private calculateDeadlineDate(task: Task): Date | null {
    if (!task.scheduledTime) return null;

    const today = new Date();
    const [hours, minutes] = task.scheduledTime.split(':').map(Number);
    
    const daysUntilTarget = this.getDaysUntilWeekday(task.weekDay);
    
    const deadlineDate = new Date(today);
    deadlineDate.setDate(today.getDate() + daysUntilTarget);
    deadlineDate.setHours(hours, minutes, 0, 0);

    // Notifica 15 minutos antes
    deadlineDate.setMinutes(deadlineDate.getMinutes() - 15);

    return deadlineDate;
  }

  /**
   * Calcula quantos dias faltam para o dia da semana especificado
   */
  private getDaysUntilWeekday(targetWeekday: number): number {
    const today = new Date().getDay();
    let days = targetWeekday - today;
    
    if (days <= 0) {
      days += 7; // Próxima semana
    }
    
    return days;
  }

  /**
   * Retorna emoji baseado na prioridade da tarefa
   */
  private getPriorityEmoji(priority: string): string {
    const emojis = {
      'low': '🟢',
      'medium': '🟡',
      'high': '🟠',
      'critical': '🔴'
    };
    return emojis[priority as keyof typeof emojis] || '⚪';
  }

  /**
   * Retorna mensagem motivacional aleatória
   */
  private getRandomMotivationalMessage(): string {
    const messages = [
      'Cada pequeno passo te leva mais perto dos seus objetivos! 🎯',
      'Hoje é uma nova oportunidade para ser mais produtivo! 💪',
      'Organize suas tarefas e veja como o dia fica mais leve! 📋',
      'Lembre-se: progresso é melhor que perfeição! ⭐',
      'Você já conseguiu antes, consegue de novo! 🚀',
      'Comece pequeno, sonhe grande! ✨',
      'Cada tarefa concluída é uma vitória! 🏆',
      'Mantenha o foco nas suas prioridades de hoje! 🎯',
      'Sua organização de hoje define seu sucesso de amanhã! 📈',
      'Respire fundo e vamos começar este dia incrível! 🌟'
    ];

    return messages[Math.floor(Math.random() * messages.length)];
  }
}

// Instância singleton do serviço
const notificationService = new NotificationService();

export default notificationService;
