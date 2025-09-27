/**
 * Tela de lista de tarefas com filtros e organização por categorias
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  Text,
  FAB,
  Chip,
  Searchbar,
  SegmentedButtons,
  List,
  Checkbox,
  IconButton,
  Menu,
  Divider,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';

// Hooks e contexto
import { useApp } from '../contexts/AppContext';
import { useTasks } from '../hooks/useTasks';

// Tipos
import { Task, TaskStatus, TaskPriority, TaskCategory, WeekDay, TaskFilter, TaskSort } from '../types';
import { ScreenProps } from '../types';

interface TaskListScreenProps extends ScreenProps {}

const TaskListScreen: React.FC<TaskListScreenProps> = ({ navigation }) => {
  const { state, changeSelectedDay } = useApp();
  const { 
    tasks, 
    loading, 
    loadTasksByWeekDay, 
    updateTaskStatus, 
    deleteTask,
    filterTasks,
    sortTasks
  } = useTasks(state.selectedWeekDay);

  // Estados locais
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<TaskStatus[]>([]);
  const [sortMenuVisible, setSortMenuVisible] = useState(false);
  const [currentSort, setCurrentSort] = useState<TaskSort>({ 
    field: 'scheduledTime', 
    direction: 'asc' 
  });

  // Carrega tarefas quando o dia selecionado muda
  useEffect(() => {
    loadTasksByWeekDay(state.selectedWeekDay);
  }, [state.selectedWeekDay]);

  // Função de refresh
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadTasksByWeekDay(state.selectedWeekDay);
    } finally {
      setRefreshing(false);
    }
  };

  // Filtra e ordena as tarefas
  const getFilteredAndSortedTasks = () => {
    let filteredTasks = tasks;

    // Aplicar filtros
    const filter: TaskFilter = {
      status: filterStatus.length > 0 ? filterStatus : undefined,
      searchText: searchQuery.trim() || undefined,
    };

    if (filter.status || filter.searchText) {
      filteredTasks = filterTasks(filter);
    }

    // Aplicar ordenação
    return sortTasks(currentSort);
  };

  // Botões de filtro por status
  const statusFilters = [
    { value: '', label: 'Todas' },
    { value: TaskStatus.PENDING, label: 'Pendentes' },
    { value: TaskStatus.COMPLETED, label: 'Concluídas' },
    { value: TaskStatus.OVERDUE, label: 'Atrasadas' },
  ];

  // Dias da semana para seleção
  const weekDays = [
    { value: WeekDay.SUNDAY, label: 'Dom' },
    { value: WeekDay.MONDAY, label: 'Seg' },
    { value: WeekDay.TUESDAY, label: 'Ter' },
    { value: WeekDay.WEDNESDAY, label: 'Qua' },
    { value: WeekDay.THURSDAY, label: 'Qui' },
    { value: WeekDay.FRIDAY, label: 'Sex' },
    { value: WeekDay.SATURDAY, label: 'Sáb' },
  ];

  // Opções de ordenação
  const sortOptions = [
    { field: 'scheduledTime', direction: 'asc', label: 'Horário (Cedo → Tarde)' },
    { field: 'scheduledTime', direction: 'desc', label: 'Horário (Tarde → Cedo)' },
    { field: 'priority', direction: 'desc', label: 'Prioridade (Alta → Baixa)' },
    { field: 'priority', direction: 'asc', label: 'Prioridade (Baixa → Alta)' },
    { field: 'title', direction: 'asc', label: 'Nome (A → Z)' },
    { field: 'title', direction: 'desc', label: 'Nome (Z → A)' },
    { field: 'createdAt', direction: 'desc', label: 'Criação (Recente → Antiga)' },
    { field: 'createdAt', direction: 'asc', label: 'Criação (Antiga → Recente)' },
  ];

  // Componente de item de tarefa
  const TaskItem: React.FC<{ task: Task }> = ({ task }) => {
    const [menuVisible, setMenuVisible] = useState(false);

    const getPriorityColor = (priority: TaskPriority): string => {
      const colors = {
        [TaskPriority.LOW]: '#4CAF50',
        [TaskPriority.MEDIUM]: '#FF9800',
        [TaskPriority.HIGH]: '#FF5722',
        [TaskPriority.CRITICAL]: '#F44336',
      };
      return colors[priority];
    };

    const getCategoryIcon = (category: TaskCategory): string => {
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

    const formatCategory = (category: TaskCategory): string => {
      const labels = {
        [TaskCategory.WORK]: 'Trabalho',
        [TaskCategory.PERSONAL]: 'Pessoal',
        [TaskCategory.HEALTH]: 'Saúde',
        [TaskCategory.EDUCATION]: 'Educação',
        [TaskCategory.FINANCE]: 'Financeiro',
        [TaskCategory.SOCIAL]: 'Social',
        [TaskCategory.HOME]: 'Casa',
        [TaskCategory.OTHER]: 'Outros',
      };
      return labels[category];
    };

    return (
      <Card style={[
        styles.taskCard,
        task.status === TaskStatus.COMPLETED && styles.completedTask
      ]}>
        <Card.Content>
          <View style={styles.taskHeader}>
            <View style={styles.taskMainInfo}>
              <Checkbox
                status={task.status === TaskStatus.COMPLETED ? 'checked' : 'unchecked'}
                onPress={() => updateTaskStatus(
                  task.id,
                  task.status === TaskStatus.COMPLETED ? TaskStatus.PENDING : TaskStatus.COMPLETED
                )}
              />
              <View style={styles.taskDetails}>
                <Title style={[
                  styles.taskTitle,
                  task.status === TaskStatus.COMPLETED && styles.completedTaskTitle
                ]}>
                  {task.title}
                </Title>
                
                <View style={styles.taskMeta}>
                  <Chip 
                    icon={getCategoryIcon(task.category)}
                    compact
                    style={styles.categoryChip}
                  >
                    {formatCategory(task.category)}
                  </Chip>
                  
                  <Chip
                    compact
                    style={[
                      styles.priorityChip,
                      { backgroundColor: getPriorityColor(task.priority) + '20' }
                    ]}
                    textStyle={{ color: getPriorityColor(task.priority) }}
                  >
                    {task.priority.toUpperCase()}
                  </Chip>
                </View>

                {task.description && (
                  <Paragraph style={[
                    styles.taskDescription,
                    task.status === TaskStatus.COMPLETED && styles.completedTaskText
                  ]}>
                    {task.description}
                  </Paragraph>
                )}

                <View style={styles.taskInfo}>
                  {task.scheduledTime && (
                    <Text style={styles.taskTime}>
                      <MaterialIcons name="schedule" size={14} />
                      {' '}{task.scheduledTime}
                    </Text>
                  )}
                  
                  {task.estimatedDuration && (
                    <Text style={styles.taskDuration}>
                      <MaterialIcons name="timer" size={14} />
                      {' '}{task.estimatedDuration}min
                    </Text>
                  )}
                </View>

                {task.tags && task.tags.length > 0 && (
                  <View style={styles.tagsContainer}>
                    {task.tags.map((tag, index) => (
                      <Chip key={index} compact style={styles.tagChip}>
                        {tag}
                      </Chip>
                    ))}
                  </View>
                )}
              </View>
            </View>

            <Menu
              visible={menuVisible}
              onDismiss={() => setMenuVisible(false)}
              anchor={
                <IconButton
                  icon="more-vert"
                  onPress={() => setMenuVisible(true)}
                />
              }
            >
              <Menu.Item
                onPress={() => {
                  setMenuVisible(false);
                  navigation.navigate('TaskDetail', { taskId: task.id });
                }}
                title="Editar"
                leadingIcon="edit"
              />
              <Menu.Item
                onPress={() => {
                  setMenuVisible(false);
                  updateTaskStatus(
                    task.id,
                    task.status === TaskStatus.COMPLETED ? TaskStatus.PENDING : TaskStatus.COMPLETED
                  );
                }}
                title={task.status === TaskStatus.COMPLETED ? 'Marcar Pendente' : 'Marcar Concluída'}
                leadingIcon={task.status === TaskStatus.COMPLETED ? 'undo' : 'check'}
              />
              <Divider />
              <Menu.Item
                onPress={() => {
                  setMenuVisible(false);
                  deleteTask(task.id);
                }}
                title="Excluir"
                leadingIcon="delete"
                titleStyle={{ color: '#F44336' }}
              />
            </Menu>
          </View>
        </Card.Content>
      </Card>
    );
  };

  const filteredTasks = getFilteredAndSortedTasks();

  return (
    <View style={styles.container}>
      {/* Seleção de dia da semana */}
      <Card style={styles.daySelector}>
        <Card.Content>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.dayButtons}>
              {weekDays.map(({ value, label }) => (
                <Button
                  key={value}
                  mode={state.selectedWeekDay === value ? 'contained' : 'outlined'}
                  onPress={() => changeSelectedDay(value)}
                  style={styles.dayButton}
                  compact
                >
                  {label}
                </Button>
              ))}
            </View>
          </ScrollView>
        </Card.Content>
      </Card>

      {/* Barra de pesquisa */}
      <Searchbar
        placeholder="Pesquisar tarefas..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchBar}
      />

      {/* Filtros e ordenação */}
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filterButtons}>
            {statusFilters.map(({ value, label }) => (
              <Chip
                key={value}
                mode={
                  (value === '' && filterStatus.length === 0) ||
                  (value !== '' && filterStatus.includes(value as TaskStatus))
                    ? 'flat'
                    : 'outlined'
                }
                onPress={() => {
                  if (value === '') {
                    setFilterStatus([]);
                  } else {
                    const status = value as TaskStatus;
                    setFilterStatus(prev =>
                      prev.includes(status)
                        ? prev.filter(s => s !== status)
                        : [...prev, status]
                    );
                  }
                }}
                style={styles.filterChip}
              >
                {label}
              </Chip>
            ))}
          </View>
        </ScrollView>

        <Menu
          visible={sortMenuVisible}
          onDismiss={() => setSortMenuVisible(false)}
          anchor={
            <Button
              mode="outlined"
              onPress={() => setSortMenuVisible(true)}
              icon="sort"
              compact
            >
              Ordenar
            </Button>
          }
        >
          {sortOptions.map((option) => (
            <Menu.Item
              key={`${option.field}-${option.direction}`}
              onPress={() => {
                setCurrentSort({
                  field: option.field as any,
                  direction: option.direction as any,
                });
                setSortMenuVisible(false);
              }}
              title={option.label}
            />
          ))}
        </Menu>
      </View>

      {/* Lista de tarefas */}
      <ScrollView
        style={styles.tasksList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredTasks.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="assignment" size={64} color="#ccc" />
            <Text style={styles.emptyStateText}>
              {searchQuery || filterStatus.length > 0
                ? 'Nenhuma tarefa encontrada'
                : 'Nenhuma tarefa para este dia'
              }
            </Text>
            <Text style={styles.emptyStateSubtext}>
              {searchQuery || filterStatus.length > 0
                ? 'Tente ajustar os filtros de pesquisa'
                : 'Adicione uma nova tarefa para começar!'
              }
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.resultsCount}>
              {filteredTasks.length} tarefa{filteredTasks.length !== 1 ? 's' : ''} encontrada{filteredTasks.length !== 1 ? 's' : ''}
            </Text>
            
            {filteredTasks.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </>
        )}

        {/* Espaçamento para o FAB */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Botão flutuante para adicionar tarefa */}
      <FAB
        style={styles.fab}
        icon="plus"
        label="Nova Tarefa"
        onPress={() => navigation.navigate('TaskCreate', { 
          weekDay: state.selectedWeekDay 
        })}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  daySelector: {
    margin: 16,
    marginBottom: 8,
    elevation: 2,
  },
  dayButtons: {
    flexDirection: 'row',
  },
  dayButton: {
    marginRight: 8,
  },
  searchBar: {
    marginHorizontal: 16,
    marginBottom: 8,
  },
  filtersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  filterButtons: {
    flexDirection: 'row',
  },
  filterChip: {
    marginRight: 8,
  },
  tasksList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  resultsCount: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center',
  },
  taskCard: {
    marginVertical: 4,
    elevation: 2,
  },
  completedTask: {
    opacity: 0.7,
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  taskMainInfo: {
    flex: 1,
    flexDirection: 'row',
  },
  taskDetails: {
    flex: 1,
    marginLeft: 8,
  },
  taskTitle: {
    fontSize: 16,
    marginBottom: 4,
  },
  completedTaskTitle: {
    textDecorationLine: 'line-through',
    color: '#666',
  },
  taskMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  categoryChip: {
    marginRight: 8,
    marginBottom: 4,
  },
  priorityChip: {
    marginRight: 8,
    marginBottom: 4,
  },
  taskDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  completedTaskText: {
    color: '#999',
  },
  taskInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  taskTime: {
    fontSize: 12,
    color: '#6200EA',
    marginRight: 16,
    alignItems: 'center',
  },
  taskDuration: {
    fontSize: 12,
    color: '#666',
    alignItems: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tagChip: {
    marginRight: 4,
    marginBottom: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyStateText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#6200EA',
  },
});

export default TaskListScreen;
