/**
 * Tela de configurações da aplicação
 * Permite ajustar preferências do usuário, tema, notificações, etc.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  List,
  Switch,
  Button,
  Dialog,
  Portal,
  RadioButton,
  TextInput,
  Snackbar,
  Divider,
  Text,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';

// Hooks e contexto
import { useApp } from '../contexts/AppContext';

// Tipos
import { UserSettings, WeekDay } from '../types';
import { ScreenProps } from '../types';

interface SettingsScreenProps extends ScreenProps {}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
  const { state, updateSettings } = useApp();
  
  // Estados locais
  const [themeDialogVisible, setThemeDialogVisible] = useState(false);
  const [weekStartDialogVisible, setWeekStartDialogVisible] = useState(false);
  const [goalDialogVisible, setGoalDialogVisible] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [tempGoal, setTempGoal] = useState('5');

  // Configurações atuais
  const settings = state.settings;

  // Opções de tema
  const themeOptions = [
    { value: 'light', label: 'Claro', icon: 'light-mode' },
    { value: 'dark', label: 'Escuro', icon: 'dark-mode' },
    { value: 'auto', label: 'Automático', icon: 'brightness-auto' },
  ];

  // Opções de dia de início da semana
  const weekStartOptions = [
    { value: WeekDay.SUNDAY, label: 'Domingo' },
    { value: WeekDay.MONDAY, label: 'Segunda-feira' },
  ];

  // Função para mostrar snackbar
  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  // Atualiza uma configuração específica
  const updateSetting = async <K extends keyof UserSettings>(
    key: K, 
    value: UserSettings[K]
  ) => {
    if (!settings) return;

    const success = await updateSettings({ [key]: value });
    if (success) {
      showSnackbar('Configuração salva com sucesso!');
    } else {
      showSnackbar('Erro ao salvar configuração.');
    }
  };

  // Componente de item de configuração
  const SettingItem: React.FC<{
    title: string;
    description?: string;
    icon: string;
    right?: React.ReactNode;
    onPress?: () => void;
  }> = ({ title, description, icon, right, onPress }) => (
    <List.Item
      title={title}
      description={description}
      left={(props) => <MaterialIcons {...props} name={icon as any} size={24} />}
      right={() => right}
      onPress={onPress}
      style={styles.settingItem}
    />
  );

  if (!settings) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Carregando configurações...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Aparência */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>🎨 Aparência</Title>
            
            <SettingItem
              title="Tema"
              description={
                settings.theme === 'light' ? 'Claro' :
                settings.theme === 'dark' ? 'Escuro' : 'Automático'
              }
              icon="palette"
              right={<MaterialIcons name="chevron-right" size={24} />}
              onPress={() => setThemeDialogVisible(true)}
            />
          </Card.Content>
        </Card>

        {/* Notificações */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>🔔 Notificações</Title>
            
            <SettingItem
              title="Notificações ativadas"
              description="Receber lembretes de tarefas"
              icon="notifications"
              right={
                <Switch
                  value={settings.notificationsEnabled}
                  onValueChange={(value) => updateSetting('notificationsEnabled', value)}
                />
              }
            />

            <SettingItem
              title="Horário padrão dos lembretes"
              description={`${settings.defaultReminderTime} - Horário padrão para novos lembretes`}
              icon="schedule"
              right={<MaterialIcons name="chevron-right" size={24} />}
              onPress={() => {
                // Aqui seria aberto um picker de horário
                Alert.alert(
                  'Horário de Lembrete',
                  'Funcionalidade em desenvolvimento',
                  [{ text: 'OK' }]
                );
              }}
            />
          </Card.Content>
        </Card>

        {/* Agenda */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>📅 Agenda</Title>
            
            <SettingItem
              title="Início da semana"
              description={
                settings.weekStartsOn === WeekDay.SUNDAY ? 'Domingo' : 'Segunda-feira'
              }
              icon="today"
              right={<MaterialIcons name="chevron-right" size={24} />}
              onPress={() => setWeekStartDialogVisible(true)}
            />

            <SettingItem
              title="Meta diária de tarefas"
              description={`${settings.dailyGoalTasks} tarefas por dia`}
              icon="flag"
              right={<MaterialIcons name="chevron-right" size={24} />}
              onPress={() => {
                setTempGoal(settings.dailyGoalTasks.toString());
                setGoalDialogVisible(true);
              }}
            />

            <SettingItem
              title="Formato de hora"
              description={settings.timeFormat === '24h' ? '24 horas' : '12 horas (AM/PM)'}
              icon="access-time"
              right={
                <Switch
                  value={settings.timeFormat === '24h'}
                  onValueChange={(value) => updateSetting('timeFormat', value ? '24h' : '12h')}
                />
              }
            />
          </Card.Content>
        </Card>

        {/* Dados */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>💾 Dados</Title>
            
            <SettingItem
              title="Exportar dados"
              description="Exportar todas as tarefas e configurações"
              icon="file-download"
              right={<MaterialIcons name="chevron-right" size={24} />}
              onPress={() => {
                Alert.alert(
                  'Exportar Dados',
                  'Funcionalidade em desenvolvimento',
                  [{ text: 'OK' }]
                );
              }}
            />

            <SettingItem
              title="Importar dados"
              description="Importar dados de backup"
              icon="file-upload"
              right={<MaterialIcons name="chevron-right" size={24} />}
              onPress={() => {
                Alert.alert(
                  'Importar Dados',
                  'Funcionalidade em desenvolvimento',
                  [{ text: 'OK' }]
                );
              }}
            />

            <Divider style={styles.divider} />

            <SettingItem
              title="Limpar todos os dados"
              description="Remove todas as tarefas e configurações"
              icon="delete-forever"
              right={<MaterialIcons name="chevron-right" size={24} />}
              onPress={() => {
                Alert.alert(
                  'Limpar Dados',
                  'Tem certeza que deseja excluir todos os dados? Esta ação não pode ser desfeita.',
                  [
                    { text: 'Cancelar', style: 'cancel' },
                    { 
                      text: 'Excluir', 
                      style: 'destructive',
                      onPress: () => {
                        showSnackbar('Funcionalidade em desenvolvimento');
                      }
                    },
                  ]
                );
              }}
            />
          </Card.Content>
        </Card>

        {/* Sobre */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>ℹ️ Sobre</Title>
            
            <SettingItem
              title="Versão do app"
              description="1.0.0"
              icon="info"
            />

            <SettingItem
              title="Desenvolvido com"
              description="React Native + Kotlin"
              icon="code"
            />

            <SettingItem
              title="Política de privacidade"
              description="Como tratamos seus dados"
              icon="privacy-tip"
              right={<MaterialIcons name="open-in-new" size={24} />}
              onPress={() => {
                Alert.alert(
                  'Política de Privacidade',
                  'Todos os dados ficam armazenados localmente no seu dispositivo. Não coletamos ou compartilhamos informações pessoais.',
                  [{ text: 'Entendi' }]
                );
              }}
            />

            <SettingItem
              title="Reportar bug ou sugestão"
              description="Ajude-nos a melhorar o app"
              icon="bug-report"
              right={<MaterialIcons name="chevron-right" size={24} />}
              onPress={() => {
                Alert.alert(
                  'Feedback',
                  'Funcionalidade em desenvolvimento',
                  [{ text: 'OK' }]
                );
              }}
            />
          </Card.Content>
        </Card>

        {/* Espaçamento final */}
        <View style={{ height: 32 }} />
      </ScrollView>

      {/* Dialog de seleção de tema */}
      <Portal>
        <Dialog 
          visible={themeDialogVisible} 
          onDismiss={() => setThemeDialogVisible(false)}
        >
          <Dialog.Title>Selecionar Tema</Dialog.Title>
          <Dialog.Content>
            <RadioButton.Group
              onValueChange={(value) => updateSetting('theme', value as any)}
              value={settings.theme}
            >
              {themeOptions.map((option) => (
                <RadioButton.Item
                  key={option.value}
                  label={option.label}
                  value={option.value}
                  style={styles.radioItem}
                />
              ))}
            </RadioButton.Group>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setThemeDialogVisible(false)}>
              Fechar
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Dialog de seleção do início da semana */}
      <Portal>
        <Dialog 
          visible={weekStartDialogVisible} 
          onDismiss={() => setWeekStartDialogVisible(false)}
        >
          <Dialog.Title>Início da Semana</Dialog.Title>
          <Dialog.Content>
            <RadioButton.Group
              onValueChange={(value) => updateSetting('weekStartsOn', parseInt(value) as WeekDay)}
              value={settings.weekStartsOn.toString()}
            >
              {weekStartOptions.map((option) => (
                <RadioButton.Item
                  key={option.value}
                  label={option.label}
                  value={option.value.toString()}
                  style={styles.radioItem}
                />
              ))}
            </RadioButton.Group>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setWeekStartDialogVisible(false)}>
              Fechar
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Dialog de meta diária */}
      <Portal>
        <Dialog 
          visible={goalDialogVisible} 
          onDismiss={() => setGoalDialogVisible(false)}
        >
          <Dialog.Title>Meta Diária de Tarefas</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Número de tarefas por dia"
              value={tempGoal}
              onChangeText={setTempGoal}
              keyboardType="numeric"
              mode="outlined"
            />
            <Text style={styles.goalHint}>
              Defina quantas tarefas você pretende completar por dia em média.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setGoalDialogVisible(false)}>
              Cancelar
            </Button>
            <Button 
              onPress={() => {
                const goal = parseInt(tempGoal) || 5;
                updateSetting('dailyGoalTasks', goal);
                setGoalDialogVisible(false);
              }}
              mode="contained"
            >
              Salvar
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Snackbar para feedback */}
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        style={styles.snackbar}
      >
        {snackbarMessage}
      </Snackbar>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionCard: {
    margin: 16,
    marginBottom: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 8,
    color: '#333',
  },
  settingItem: {
    paddingVertical: 4,
  },
  divider: {
    marginVertical: 8,
  },
  radioItem: {
    paddingVertical: 4,
  },
  goalHint: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    lineHeight: 16,
  },
  snackbar: {
    backgroundColor: '#6200EA',
  },
});

export default SettingsScreen;
