/**
 * Tela inicial da aplicação - Dashboard com resumo semanal
 * Exibe estatísticas, progresso e tarefas do dia atual
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Dimensions,
  RefreshControl,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  ProgressBar,
  Text,
  FAB,
  Chip,
  Surface,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { LineChart, PieChart } from 'react-native-chart-kit';

// Hooks e contexto
import { useApp } from '../contexts/AppContext';
import { useTasks } from '../hooks/useTasks';

// Tipos
import { Task, TaskStatus, TaskPriority, WeekDay } from '../types';
import { ScreenProps } from '../types';

// Constantes
const screenWidth = Dimensions.get('window').width;
const CHART_WIDTH = screenWidth - 32;

interface HomeScreenProps extends ScreenProps {}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { state, getWeekProgress, getTotalTasksThisWeek, getCompletedTasksThisWeek, getTasksForDay } = useApp();
  const { tasks, loading, loadTasksByWeekDay, updateTaskStatus } = useTasks(state.selectedWeekDay);
  
  const [refreshing, setRefreshing] = useState(false);
  const [todayTasks, setTodayTasks] = useState<Task[]>([]);

  // Carrega tarefas do dia atual
  useEffect(() => {
    const today = new Date().getDay() as WeekDay;
    const dailyTasks = getTasksForDay(today);
    setTodayTasks(dailyTasks);
  }, [tasks, getTasksForDay]);

  // Função de refresh
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const today = new Date().getDay() as WeekDay;
      await loadTasksByWeekDay(today);
    } finally {
      setRefreshing(false);
    }
  };

  // Dados para o gráfico de progresso semanal
  const getWeeklyProgressData = () => {
    const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const progressData = weekDays.map((_, index) => {
      const dayTasks = getTasksForDay(index as WeekDay);
      const completed = dayTasks.filter(task => task.status === TaskStatus.COMPLETED).length;
      const total = dayTasks.length;
      return total > 0 ? (completed / total) * 100 : 0;
    });

    return {
      labels: weekDays,
      datasets: [
        {
          data: progressData,
          strokeWidth: 2,
          color: (opacity = 1) => `rgba(98, 0, 234, ${opacity})`,
        },
      ],
    };
  };

  // Dados para o gráfico de distribuição de categorias
  const getCategoryDistribution = () => {
    const categories: { [key: string]: number } = {};
    
    tasks.forEach(task => {
      categories[task.category] = (categories[task.category] || 0) + 1;
    });

    const colors = [
      '#6200EA', '#03DAC6', '#FF6B35', '#4CAF50', 
      '#FF9800', '#E91E63', '#9C27B0', '#607D8B'
    ];

    return Object.entries(categories).map(([name, population], index) => ({
      name,
      population,
      color: colors[index % colors.length],
      legendFontColor: '#333',
      legendFontSize: 12,
    }));
  };

  // Componente de estatística rápida
  const StatCard: React.FC<{ 
    title: string; 
    value: string; 
    icon: string; 
    color: string;
  }> = ({ title, value, icon, color }) => (
    <Surface style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statCardContent}>
        <MaterialIcons name={icon as any} size={24} color={color} />
        <View style={styles.statCardText}>
          <Text style={styles.statValue}>{value}</Text>
          <Text style={styles.statTitle}>{title}</Text>
        </View>
      </View>
    </Surface>
  );

  // Componente de tarefa rápida
  const QuickTaskItem: React.FC<{ task: Task }> = ({ task }) => (
    <Card style={styles.taskCard}>
      <Card.Content>
        <View style={styles.taskHeader}>
          <View style={styles.taskInfo}>
            <Title style={styles.taskTitle}>{task.title}</Title>
            <Chip 
              mode="outlined" 
              compact
              style={[styles.priorityChip, { borderColor: getPriorityColor(task.priority) }]}
            >
              {getPriorityText(task.priority)}
            </Chip>
          </View>
          <Button
            mode={task.status === TaskStatus.COMPLETED ? 'contained' : 'outlined'}
            onPress={() => updateTaskStatus(
              task.id, 
              task.status === TaskStatus.COMPLETED ? TaskStatus.PENDING : TaskStatus.COMPLETED
            )}
            compact
            icon={task.status === TaskStatus.COMPLETED ? 'check' : 'check-circle-outline'}
          >
            {task.status === TaskStatus.COMPLETED ? 'Feita' : 'Marcar'}
          </Button>
        </View>
        {task.description && (
          <Paragraph style={styles.taskDescription}>{task.description}</Paragraph>
        )}
        {task.scheduledTime && (
          <Text style={styles.taskTime}>
            <MaterialIcons name="schedule" size={16} />
            {' '}{task.scheduledTime}
          </Text>
        )}
      </Card.Content>
    </Card>
  );

  // Função auxiliar para cor da prioridade
  const getPriorityColor = (priority: TaskPriority): string => {
    const colors = {
      [TaskPriority.LOW]: '#4CAF50',
      [TaskPriority.MEDIUM]: '#FF9800',
      [TaskPriority.HIGH]: '#FF5722',
      [TaskPriority.CRITICAL]: '#F44336',
    };
    return colors[priority];
  };

  // Função auxiliar para texto da prioridade
  const getPriorityText = (priority: TaskPriority): string => {
    const texts = {
      [TaskPriority.LOW]: 'Baixa',
      [TaskPriority.MEDIUM]: 'Média',
      [TaskPriority.HIGH]: 'Alta',
      [TaskPriority.CRITICAL]: 'Crítica',
    };
    return texts[priority];
  };

  // Calcula estatísticas do dia
  const todayStats = {
    total: todayTasks.length,
    completed: todayTasks.filter(t => t.status === TaskStatus.COMPLETED).length,
    pending: todayTasks.filter(t => t.status === TaskStatus.PENDING).length,
    overdue: todayTasks.filter(t => t.status === TaskStatus.OVERDUE).length,
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Saudação e progresso semanal */}
        <Card style={styles.welcomeCard}>
          <Card.Content>
            <Title style={styles.welcomeTitle}>
              Olá! Como está sua semana?
            </Title>
            <Paragraph style={styles.welcomeSubtitle}>
              Você completou {getCompletedTasksThisWeek()} de {getTotalTasksThisWeek()} tarefas esta semana
            </Paragraph>
            <ProgressBar 
              progress={getWeekProgress() / 100} 
              color="#6200EA"
              style={styles.progressBar}
            />
            <Text style={styles.progressText}>
              {getWeekProgress()}% concluído
            </Text>
          </Card.Content>
        </Card>

        {/* Estatísticas rápidas */}
        <View style={styles.statsContainer}>
          <StatCard
            title="Total Hoje"
            value={todayStats.total.toString()}
            icon="today"
            color="#6200EA"
          />
          <StatCard
            title="Concluídas"
            value={todayStats.completed.toString()}
            icon="check-circle"
            color="#4CAF50"
          />
          <StatCard
            title="Pendentes"
            value={todayStats.pending.toString()}
            icon="schedule"
            color="#FF9800"
          />
          <StatCard
            title="Atrasadas"
            value={todayStats.overdue.toString()}
            icon="warning"
            color="#F44336"
          />
        </View>

        {/* Gráfico de progresso semanal */}
        <Card style={styles.chartCard}>
          <Card.Content>
            <Title>Progresso da Semana</Title>
            <LineChart
              data={getWeeklyProgressData()}
              width={CHART_WIDTH}
              height={200}
              yAxisSuffix="%"
              chartConfig={{
                backgroundColor: '#ffffff',
                backgroundGradientFrom: '#ffffff',
                backgroundGradientTo: '#ffffff',
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(98, 0, 234, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                style: {
                  borderRadius: 16,
                },
                propsForDots: {
                  r: '4',
                  strokeWidth: '2',
                  stroke: '#6200EA',
                },
              }}
              bezier
              style={styles.chart}
            />
          </Card.Content>
        </Card>

        {/* Distribuição por categoria */}
        {getCategoryDistribution().length > 0 && (
          <Card style={styles.chartCard}>
            <Card.Content>
              <Title>Tarefas por Categoria</Title>
              <PieChart
                data={getCategoryDistribution()}
                width={CHART_WIDTH}
                height={200}
                chartConfig={{
                  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                }}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft="15"
                style={styles.chart}
              />
            </Card.Content>
          </Card>
        )}

        {/* Tarefas de hoje */}
        <Card style={styles.tasksCard}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Title>Tarefas de Hoje</Title>
              <Button
                mode="text"
                onPress={() => navigation.navigate('TaskList')}
              >
                Ver Todas
              </Button>
            </View>
            
            {todayTasks.length === 0 ? (
              <View style={styles.emptyState}>
                <MaterialIcons name="assignment" size={48} color="#ccc" />
                <Text style={styles.emptyStateText}>
                  Nenhuma tarefa para hoje!
                </Text>
                <Text style={styles.emptyStateSubtext}>
                  Que tal adicionar algumas tarefas?
                </Text>
              </View>
            ) : (
              todayTasks.slice(0, 3).map((task) => (
                <QuickTaskItem key={task.id} task={task} />
              ))
            )}
          </Card.Content>
        </Card>

        {/* Espaçamento para o FAB */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Botão flutuante para adicionar tarefa */}
      <FAB
        style={styles.fab}
        icon="plus"
        label="Nova Tarefa"
        onPress={() => navigation.navigate('TaskCreate')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  welcomeCard: {
    margin: 16,
    marginBottom: 8,
    elevation: 4,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  progressBar: {
    marginTop: 16,
    height: 8,
    borderRadius: 4,
  },
  progressText: {
    textAlign: 'center',
    marginTop: 8,
    fontWeight: 'bold',
    color: '#6200EA',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 2,
    borderRadius: 8,
    elevation: 2,
    borderLeftWidth: 4,
  },
  statCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  statCardText: {
    marginLeft: 12,
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
  },
  chartCard: {
    margin: 16,
    marginBottom: 8,
    elevation: 4,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  tasksCard: {
    margin: 16,
    marginBottom: 8,
    elevation: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  taskCard: {
    marginVertical: 4,
    elevation: 2,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  taskInfo: {
    flex: 1,
    marginRight: 16,
  },
  taskTitle: {
    fontSize: 16,
    marginBottom: 4,
  },
  taskDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  taskTime: {
    fontSize: 12,
    color: '#6200EA',
    marginTop: 8,
    alignItems: 'center',
  },
  priorityChip: {
    alignSelf: 'flex-start',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#6200EA',
  },
});

export default HomeScreen;
