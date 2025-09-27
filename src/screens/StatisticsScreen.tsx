/**
 * Tela de estatísticas e relatórios de progresso
 * Exibe gráficos e métricas detalhadas sobre as tarefas
 */

import React, { useState, useEffect } from 'react';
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
  Text,
  SegmentedButtons,
  Surface,
  Chip,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import {
  LineChart,
  PieChart,
  BarChart,
  ProgressChart,
} from 'react-native-chart-kit';

// Hooks e contexto
import { useApp } from '../contexts/AppContext';
import { useTasks } from '../hooks/useTasks';

// Tipos
import { Task, TaskStatus, TaskPriority, TaskCategory, WeekDay, DayStatistics } from '../types';
import { ScreenProps } from '../types';

// Constantes
const screenWidth = Dimensions.get('window').width;
const CHART_WIDTH = screenWidth - 32;

interface StatisticsScreenProps extends ScreenProps {}

const StatisticsScreen: React.FC<StatisticsScreenProps> = ({ navigation }) => {
  const { state, getTotalTasksThisWeek, getCompletedTasksThisWeek, getWeekProgress } = useApp();
  const { tasks, loading, loadDayStatistics, statistics } = useTasks();

  // Estados locais
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('week');
  const [selectedMetric, setSelectedMetric] = useState<'completion' | 'productivity' | 'categories'>('completion');

  // Função de refresh
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      // Recarregar estatísticas
      const today = new Date().toISOString().split('T')[0];
      await loadDayStatistics(today);
    } finally {
      setRefreshing(false);
    }
  };

  // Dados simulados para demonstração (em uma app real, viriam do banco)
  const generateWeeklyData = () => {
    const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const completionData = [65, 80, 75, 90, 85, 70, 60]; // Percentuais de conclusão
    const taskCounts = [8, 12, 10, 15, 14, 9, 7]; // Número total de tarefas

    return {
      labels: weekDays,
      completion: completionData,
      taskCounts: taskCounts,
    };
  };

  // Dados para o gráfico de progresso semanal
  const getProgressData = () => {
    const data = generateWeeklyData();
    return {
      labels: data.labels,
      datasets: [
        {
          data: data.completion,
          strokeWidth: 3,
          color: (opacity = 1) => `rgba(98, 0, 234, ${opacity})`,
        },
      ],
    };
  };

  // Dados para o gráfico de barras (tarefas por dia)
  const getTaskCountData = () => {
    const data = generateWeeklyData();
    return {
      labels: data.labels,
      datasets: [
        {
          data: data.taskCounts,
          color: (opacity = 1) => `rgba(3, 218, 198, ${opacity})`,
        },
      ],
    };
  };

  // Dados para gráfico de pizza (categorias)
  const getCategoryData = () => {
    const categoryCounts: { [key in TaskCategory]: number } = {
      [TaskCategory.WORK]: 0,
      [TaskCategory.PERSONAL]: 0,
      [TaskCategory.HEALTH]: 0,
      [TaskCategory.EDUCATION]: 0,
      [TaskCategory.FINANCE]: 0,
      [TaskCategory.SOCIAL]: 0,
      [TaskCategory.HOME]: 0,
      [TaskCategory.OTHER]: 0,
    };

    // Contar tarefas por categoria
    tasks.forEach(task => {
      categoryCounts[task.category]++;
    });

    const colors = [
      '#6200EA', '#03DAC6', '#FF6B35', '#4CAF50',
      '#FF9800', '#E91E63', '#9C27B0', '#607D8B'
    ];

    const categoryLabels: { [key in TaskCategory]: string } = {
      [TaskCategory.WORK]: 'Trabalho',
      [TaskCategory.PERSONAL]: 'Pessoal',
      [TaskCategory.HEALTH]: 'Saúde',
      [TaskCategory.EDUCATION]: 'Educação',
      [TaskCategory.FINANCE]: 'Financeiro',
      [TaskCategory.SOCIAL]: 'Social',
      [TaskCategory.HOME]: 'Casa',
      [TaskCategory.OTHER]: 'Outros',
    };

    return Object.entries(categoryCounts)
      .filter(([, count]) => count > 0)
      .map(([category, count], index) => ({
        name: categoryLabels[category as TaskCategory],
        population: count,
        color: colors[index % colors.length],
        legendFontColor: '#333',
        legendFontSize: 12,
      }));
  };

  // Dados para gráfico de progresso circular
  const getCircularProgressData = () => {
    const weekProgress = getWeekProgress() / 100;
    const completedToday = tasks.filter(t => t.status === TaskStatus.COMPLETED).length;
    const totalToday = tasks.length;
    const todayProgress = totalToday > 0 ? completedToday / totalToday : 0;

    return {
      labels: ['Semana', 'Hoje'],
      data: [weekProgress, todayProgress],
      colors: ['#6200EA', '#03DAC6'],
    };
  };

  // Métricas resumidas
  const getMetricsSummary = () => {
    const totalTasks = getTotalTasksThisWeek();
    const completedTasks = getCompletedTasksThisWeek();
    const pendingTasks = tasks.filter(t => t.status === TaskStatus.PENDING).length;
    const overdueTasks = tasks.filter(t => t.status === TaskStatus.OVERDUE).length;

    return {
      total: totalTasks,
      completed: completedTasks,
      pending: pendingTasks,
      overdue: overdueTasks,
      completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      productivity: completedTasks > 0 ? Math.round((completedTasks * 100) / 7) : 0, // Tarefas por dia
    };
  };

  // Componente de cartão de métrica
  const MetricCard: React.FC<{
    title: string;
    value: string;
    subtitle?: string;
    icon: string;
    color: string;
    trend?: 'up' | 'down' | 'stable';
  }> = ({ title, value, subtitle, icon, color, trend }) => (
    <Surface style={[styles.metricCard, { borderLeftColor: color }]}>
      <View style={styles.metricContent}>
        <View style={styles.metricHeader}>
          <MaterialIcons name={icon as any} size={24} color={color} />
          {trend && (
            <MaterialIcons
              name={
                trend === 'up' ? 'trending-up' :
                trend === 'down' ? 'trending-down' : 'trending-flat'
              }
              size={16}
              color={
                trend === 'up' ? '#4CAF50' :
                trend === 'down' ? '#F44336' : '#666'
              }
            />
          )}
        </View>
        <Text style={styles.metricValue}>{value}</Text>
        <Text style={styles.metricTitle}>{title}</Text>
        {subtitle && (
          <Text style={styles.metricSubtitle}>{subtitle}</Text>
        )}
      </View>
    </Surface>
  );

  const metrics = getMetricsSummary();

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Seleção de período */}
        <Card style={styles.periodCard}>
          <Card.Content>
            <SegmentedButtons
              value={selectedPeriod}
              onValueChange={(value) => setSelectedPeriod(value as any)}
              buttons={[
                { value: 'week', label: 'Semana' },
                { value: 'month', label: 'Mês' },
                { value: 'year', label: 'Ano' },
              ]}
            />
          </Card.Content>
        </Card>

        {/* Cartões de métricas principais */}
        <View style={styles.metricsGrid}>
          <MetricCard
            title="Taxa de Conclusão"
            value={`${metrics.completionRate}%`}
            icon="assignment"
            color="#6200EA"
            trend="up"
          />
          <MetricCard
            title="Total de Tarefas"
            value={metrics.total.toString()}
            icon="list"
            color="#03DAC6"
          />
          <MetricCard
            title="Concluídas"
            value={metrics.completed.toString()}
            icon="check-circle"
            color="#4CAF50"
            trend="up"
          />
          <MetricCard
            title="Pendentes"
            value={metrics.pending.toString()}
            icon="pending"
            color="#FF9800"
          />
          <MetricCard
            title="Atrasadas"
            value={metrics.overdue.toString()}
            icon="warning"
            color="#F44336"
            trend={metrics.overdue > 0 ? 'down' : 'stable'}
          />
          <MetricCard
            title="Produtividade"
            value={`${metrics.productivity}%`}
            subtitle="tarefas/dia"
            icon="trending-up"
            color="#9C27B0"
            trend="up"
          />
        </View>

        {/* Seleção de métrica para gráfico */}
        <Card style={styles.metricSelectorCard}>
          <Card.Content>
            <Title>Visualizações</Title>
            <SegmentedButtons
              value={selectedMetric}
              onValueChange={(value) => setSelectedMetric(value as any)}
              buttons={[
                { value: 'completion', label: 'Conclusão' },
                { value: 'productivity', label: 'Produtividade' },
                { value: 'categories', label: 'Categorias' },
              ]}
            />
          </Card.Content>
        </Card>

        {/* Gráfico de progresso circular */}
        <Card style={styles.chartCard}>
          <Card.Content>
            <Title>Progresso Atual</Title>
            <ProgressChart
              data={getCircularProgressData()}
              width={CHART_WIDTH}
              height={200}
              strokeWidth={16}
              radius={32}
              chartConfig={{
                backgroundColor: '#ffffff',
                backgroundGradientFrom: '#ffffff',
                backgroundGradientTo: '#ffffff',
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              }}
              hideLegend={false}
              style={styles.chart}
            />
          </Card.Content>
        </Card>

        {/* Gráfico principal baseado na métrica selecionada */}
        {selectedMetric === 'completion' && (
          <Card style={styles.chartCard}>
            <Card.Content>
              <Title>Taxa de Conclusão Semanal</Title>
              <LineChart
                data={getProgressData()}
                width={CHART_WIDTH}
                height={220}
                yAxisSuffix="%"
                chartConfig={{
                  backgroundColor: '#ffffff',
                  backgroundGradientFrom: '#ffffff',
                  backgroundGradientTo: '#ffffff',
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(98, 0, 234, ${opacity})`,
                  labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                  style: { borderRadius: 16 },
                  propsForDots: {
                    r: '5',
                    strokeWidth: '2',
                    stroke: '#6200EA',
                  },
                }}
                bezier
                style={styles.chart}
              />
            </Card.Content>
          </Card>
        )}

        {selectedMetric === 'productivity' && (
          <Card style={styles.chartCard}>
            <Card.Content>
              <Title>Tarefas por Dia da Semana</Title>
              <BarChart
                data={getTaskCountData()}
                width={CHART_WIDTH}
                height={220}
                yAxisLabel=""
                yAxisSuffix=" tarefas"
                chartConfig={{
                  backgroundColor: '#ffffff',
                  backgroundGradientFrom: '#ffffff',
                  backgroundGradientTo: '#ffffff',
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(3, 218, 198, ${opacity})`,
                  labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                  style: { borderRadius: 16 },
                  barPercentage: 0.7,
                }}
                style={styles.chart}
                showValuesOnTopOfBars
              />
            </Card.Content>
          </Card>
        )}

        {selectedMetric === 'categories' && getCategoryData().length > 0 && (
          <Card style={styles.chartCard}>
            <Card.Content>
              <Title>Distribuição por Categorias</Title>
              <PieChart
                data={getCategoryData()}
                width={CHART_WIDTH}
                height={220}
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

        {/* Insights e dicas */}
        <Card style={styles.insightsCard}>
          <Card.Content>
            <Title>💡 Insights & Dicas</Title>
            <View style={styles.insightsList}>
              <View style={styles.insightItem}>
                <MaterialIcons name="lightbulb" size={20} color="#FF9800" />
                <Paragraph style={styles.insightText}>
                  Sua taxa de conclusão está em {metrics.completionRate}%. 
                  {metrics.completionRate >= 80 
                    ? ' Excelente trabalho! Continue assim!' 
                    : ' Tente organizar melhor sua agenda para melhorar esse número.'
                  }
                </Paragraph>
              </View>
              
              <View style={styles.insightItem}>
                <MaterialIcons name="schedule" size={20} color="#4CAF50" />
                <Paragraph style={styles.insightText}>
                  {metrics.overdue > 0 
                    ? `Você tem ${metrics.overdue} tarefa${metrics.overdue > 1 ? 's' : ''} atrasada${metrics.overdue > 1 ? 's' : ''}. Considere revisar seus prazos.`
                    : 'Parabéns! Você está em dia com todas as suas tarefas.'
                  }
                </Paragraph>
              </View>

              <View style={styles.insightItem}>
                <MaterialIcons name="trending-up" size={20} color="#6200EA" />
                <Paragraph style={styles.insightText}>
                  Sua produtividade média é de {metrics.productivity}% por dia. 
                  {metrics.productivity >= 70 
                    ? ' Você está sendo muito produtivo!' 
                    : ' Tente definir metas diárias menores e mais alcançáveis.'
                  }
                </Paragraph>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Espaçamento final */}
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  periodCard: {
    margin: 16,
    marginBottom: 8,
    elevation: 2,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  metricCard: {
    width: (screenWidth - 48) / 2,
    marginVertical: 4,
    borderRadius: 8,
    elevation: 2,
    borderLeftWidth: 4,
  },
  metricContent: {
    padding: 16,
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  metricTitle: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  metricSubtitle: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
  },
  metricSelectorCard: {
    margin: 16,
    marginBottom: 8,
    elevation: 2,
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
  insightsCard: {
    margin: 16,
    marginBottom: 8,
    elevation: 2,
  },
  insightsList: {
    marginTop: 8,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 8,
  },
  insightText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    lineHeight: 20,
  },
});

export default StatisticsScreen;
