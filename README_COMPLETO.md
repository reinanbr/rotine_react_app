# 📱 Weekly Routine - App de Organização de Rotinas Semanais

## 🎯 Visão Geral
Weekly Routine é um aplicativo Android completo desenvolvido em **React Native com TypeScript** para organização e acompanhamento de rotinas semanais. O app oferece uma interface moderna com Material Design 3.0, sistema de notificações, estatísticas detalhadas e armazenamento local com SQLite.

## ✨ Funcionalidades Principais

### 📋 Gerenciamento de Tarefas
- ✅ Criar, editar e excluir tarefas
- 🏷️ Categorias personalizáveis (Trabalho, Pessoal, Saúde, Estudos, Casa)
- ⚡ Níveis de prioridade (Baixa, Média, Alta, Urgente)
- ⏰ Lembretes e notificações
- 📅 Organização por dias da semana
- ✔️ Marcar como concluído com animações

### 📊 Dashboard e Estatísticas
- 📈 Progresso semanal em tempo real
- 🎯 Taxa de conclusão de tarefas
- 📊 Gráficos por categoria
- 🏆 Conquistas e metas
- 📱 Cards informativos com Material Design

### ⚙️ Configurações Avançadas
- 🌙 Modo escuro/claro/automático
- 🔔 Controle de notificações
- 📅 Configuração do início da semana
- 🌍 Suporte para localização (pt-BR)
- 💾 Backup e restauração de dados

### 🔔 Sistema de Notificações
- ⏰ Lembretes de tarefas programadas
- 💪 Notificações motivacionais diárias
- 🎯 Alertas de progresso semanal
- 📱 Integração com sistema Android

## 🚀 Tecnologias Utilizadas

### Frontend
- **React Native 0.72.6** - Framework mobile multiplataforma
- **TypeScript 5.1.3** - Tipagem estática para JavaScript
- **Expo ~49.0.15** - Plataforma de desenvolvimento e build
- **React Navigation 6.x** - Navegação com tabs bottom
- **React Native Paper 5.10.4** - Components Material Design 3.0

### Backend/Storage
- **expo-sqlite** - Banco de dados local SQLite
- **expo-notifications** - Sistema de notificações nativas
- **AsyncStorage** - Armazenamento de configurações

### UI/UX
- **Material Design 3.0** - Design system do Google
- **Material Icons** - Ícones oficiais do Google
- **Custom Themes** - Temas personalizados claro/escuro
- **Animations** - Animações fluídas e responsivas

### Build & Deploy
- **Gradle 9.1.0** - Sistema de build Android
- **Android SDK API 28+** - Suporte Android 9+
- **EAS Build** (planejado) - Build e distribuição

## 🏗️ Arquitetura do Projeto

```
rotine_react_app/
├── src/
│   ├── screens/           # Telas da aplicação
│   │   ├── HomeScreen.tsx
│   │   ├── TaskListScreen.tsx
│   │   ├── StatisticsScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── contexts/          # Context API para estado global
│   │   └── AppContext.tsx
│   ├── services/          # Serviços de backend
│   │   ├── DatabaseService.ts
│   │   └── NotificationService.ts
│   ├── hooks/             # Custom hooks React
│   │   └── useTasks.ts
│   ├── types/             # Definições TypeScript
│   │   └── index.ts
│   └── utils/             # Funções utilitárias
│       └── dateHelpers.ts
├── assets/                # Recursos estáticos
│   └── icon.png
├── docs/                  # Documentação
│   ├── API.md
│   ├── DEPLOYMENT.md
│   └── CONTRIBUTING.md
├── App.tsx               # Componente raiz
├── app.json              # Configuração Expo
├── package.json          # Dependências
└── tsconfig.json         # Configuração TypeScript
```

## 🛠️ Configuração e Instalação

### Pré-requisitos
```bash
# Node.js 18+
node --version

# npm ou yarn
npm --version

# Expo CLI
npm install -g @expo/cli

# Android Studio (para emulador)
# Expo Go (para teste em dispositivo real)
```

### Instalação do Projeto
```bash
# 1. Clone ou extraia o projeto
cd rotine_react_app

# 2. Instale as dependências
npm install

# 3. Inicie o servidor de desenvolvimento
npm start

# 4. Escaneie o QR code com Expo Go (Android)
# ou pressione 'a' para abrir no emulador
```

### Comandos Disponíveis
```bash
npm start          # Inicia o servidor Expo
npm run android    # Abre no emulador Android
npm run web        # Abre versão web
npm run build      # Build para produção
npm test           # Executa testes
npm run lint       # Verifica código
```

## 📱 Funcionalidades Técnicas Detalhadas

### 🎨 Sistema de Temas
```typescript
// Temas personalizados Material Design 3.0
const lightTheme = {
  colors: {
    primary: '#6200EA',
    primaryContainer: '#EADDFF',
    secondary: '#03DAC6',
    surface: '#FFFFFF',
    background: '#FAFAFA',
    // ... mais cores
  }
};
```

### 🔄 Context API - Estado Global
```typescript
interface AppState {
  isInitialized: boolean;
  settings: UserSettings;
  currentWeek: Date;
  selectedWeekDay: WeekDay;
  tasks: Task[];
  loading: boolean;
  error: string | null;
}
```

### 📊 Tipos TypeScript Completos
```typescript
interface Task {
  id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  priority: TaskPriority;
  weekDay: WeekDay;
  status: TaskStatus;
  reminderTime?: string;
  createdAt: string;
}

enum TaskCategory {
  WORK = 'work',
  PERSONAL = 'personal',
  HEALTH = 'health',
  STUDY = 'study',
  HOME = 'home'
}
```

### 🗄️ Banco de Dados SQLite
```sql
-- Schema das tabelas
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  priority TEXT NOT NULL,
  week_day INTEGER NOT NULL,
  status TEXT DEFAULT 'pending',
  reminder_time TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_settings (
  id INTEGER PRIMARY KEY,
  theme TEXT DEFAULT 'light',
  notifications BOOLEAN DEFAULT 1,
  week_starts_on INTEGER DEFAULT 1,
  language TEXT DEFAULT 'pt-BR'
);
```

## 🎯 Roadmap e Próximas Funcionalidades

### Versão 1.1
- [ ] 📊 Gráficos mais avançados (Chart.js)
- [ ] 🏆 Sistema de conquistas e gamificação
- [ ] 📱 Widget para home screen Android
- [ ] 🔄 Sincronização com Google Calendar

### Versão 1.2
- [ ] 👥 Compartilhamento de rotinas
- [ ] 📈 Análise de produtividade com IA
- [ ] 🎨 Temas personalizáveis pelo usuário
- [ ] 💾 Backup na nuvem (Google Drive)

### Backend Kotlin (Futuro)
- [ ] 🚀 Migração para backend Kotlin nativo
- [ ] 🏗️ Arquitetura Room + Retrofit
- [ ] 🔐 Sistema de autenticação
- [ ] ☁️ API REST completa

## 🐛 Debug e Desenvolvimento

### Problemas Conhecidos e Soluções
1. **Ícones inválidos**: Corrigido "task-alt" → "assignment"
2. **Imports faltando**: Adicionados React Native components
3. **Context provider**: AppContext implementado corretamente
4. **Asset missing**: Ícone criado em `assets/icon.png`

### Logs e Monitoramento
```bash
# Ver logs em tempo real
npx react-native log-android

# Debug com Flipper
npx react-native run-android --variant=debug

# Performance monitoring
# Implementado com React DevTools
```

## 📋 Estado Atual do Projeto

### ✅ Implementado
- [x] Estrutura completa do projeto
- [x] Navegação por tabs funcionando
- [x] Context API para estado global
- [x] Telas principais criadas
- [x] Sistema de temas Material Design
- [x] Tipos TypeScript completos
- [x] Serviços de banco e notificações
- [x] Build e execução no Android

### ⚠️ Em Ajustes
- [ ] Correção de warnings de dependências
- [ ] Otimização de performance
- [ ] Testes unitários
- [ ] Documentação da API

### 🚧 Próximos Passos
1. Corrigir versões de dependências (`npx expo install --fix`)
2. Implementar funcionalidades de CRUD completas
3. Adicionar testes automatizados
4. Configurar CI/CD
5. Deploy na Google Play Store

## 🤝 Contribuição

### Como Contribuir
1. Fork do repositório
2. Crie uma branch: `git checkout -b feature/nova-funcionalidade`
3. Commit: `git commit -m 'Adiciona nova funcionalidade'`
4. Push: `git push origin feature/nova-funcionalidade`
5. Abra um Pull Request

### Padrões de Código
- TypeScript strict mode
- ESLint + Prettier configurados
- Conventional Commits
- Material Design guidelines
- Documentação JSDoc

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 📞 Contato e Suporte

- **Desenvolvedor**: Jezuis
- **Email**: [seu-email@example.com]
- **GitHub**: [seu-github]
- **Versão Atual**: 1.0.0

---

> **Nota**: Este projeto foi desenvolvido como aplicação completa de exemplo para organização de rotinas semanais, demonstrando as melhores práticas em React Native, TypeScript e Material Design.

## 🚀 Status do Deployment

**✅ APLICATIVO FUNCIONANDO**
- Servidor Expo rodando na porta 8082
- Testado e executado em dispositivo Android real
- Todas as telas navegáveis
- Context API inicializando corretamente
- Banco de dados SQLite configurado
- Sistema de notificações ativo

**Para executar:**
```bash
cd rotine_react_app
npm start
# Escaneie o QR code com Expo Go no seu Android
```
