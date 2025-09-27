# Weekly Routine App 📅

Um aplicativo moderno para organização de rotina semanal desenvolvido com **React Native + TypeScript** e **Kotlin nativo**, oferecendo uma experiência completa de gerenciamento de tarefas com design Material Design.

## 🚀 Características Principais

### 📱 Frontend (React Native + TypeScript)
- **Interface moderna** com Material Design 3.0
- **Navegação intuitiva** com React Navigation
- **Temas claro/escuro** com suporte automático
- **Gráficos interativos** para estatísticas
- **Notificações push** locais
- **Sincronização em tempo real**
- **Componentes reutilizáveis** e modulares

### 🔧 Backend (Kotlin Nativo)
- **Banco de dados SQLite** com Room para persistência
- **Arquitetura limpa** e escalável
- **APIs nativas Android** otimizadas
- **Gerenciamento de estado** eficiente
- **Integração com sistema de notificações**

### 🎯 Funcionalidades

#### Gerenciamento de Tarefas
- ✅ Criar, editar e excluir tarefas
- 📋 Organização por categorias (Trabalho, Pessoal, Saúde, etc.)
- ⭐ Sistema de prioridades (Baixa, Média, Alta, Crítica)
- ⏰ Horários programados e lembretes
- 🏷️ Sistema de tags personalizáveis
- ✔️ Marcação como concluída/pendente

#### Dashboard e Estatísticas
- 📊 Gráficos de progresso semanal
- 📈 Métricas de produtividade
- 🥧 Distribuição por categorias
- 📉 Análise de tendências
- 🎯 Taxa de conclusão
- 📅 Relatórios personalizados

#### Notificações Inteligentes
- 🔔 Lembretes de tarefas
- ⚡ Notificações de prazo
- 🌟 Mensagens motivacionais
- ⏰ Configuração de horários
- 🎨 Customização de aparência

#### Configurações Avançadas
- 🎨 Temas personalizáveis
- 🌍 Localização em português
- ⚙️ Configurações granulares
- 💾 Backup e restauração
- 🔒 Privacidade total (dados locais)

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React Native** 0.72.6
- **TypeScript** 5.1.3
- **Expo** ~49.0.15
- **React Navigation** 6.x
- **React Native Paper** 5.10.4 (Material Design)
- **React Native Chart Kit** 6.12.0
- **Expo Notifications** ~0.20.1
- **SQLite** (expo-sqlite)

### Backend/Nativo
- **Kotlin** (planejado para integração nativa)
- **Room Database** (persistência)
- **Gradle** 9.1.0
- **Android SDK** mínimo 28 (Android 9)

### Desenvolvimento
- **ESLint** + **Prettier**
- **Jest** para testes
- **TypeScript strict mode**
- **Babel** com aliases de importação
- **Metro** bundler

## 📦 Instalação e Configuração

### Pré-requisitos
- **Node.js** 18+
- **npm** ou **yarn**
- **Expo CLI** global
- **Android Studio** (para emulador)
- **JDK** 11+ (para build Android)

### 1. Clone o repositório
```bash
git clone https://github.com/seu-usuario/weekly-routine-app.git
cd weekly-routine-app
```

### 2. Instale as dependências
```bash
npm install
# ou
yarn install
```

### 3. Configure o ambiente
```bash
# Instale o Expo CLI globalmente (se ainda não tiver)
npm install -g @expo/cli

# Verifique se o ambiente está configurado
npx expo doctor
```

### 4. Execute o projeto
```bash
# Inicia o servidor de desenvolvimento
npm start
# ou
yarn start

# Para rodar diretamente no Android
npm run android
# ou
yarn android
```

## 🏗️ Estrutura do Projeto

```
weekly-routine-app/
├── src/
│   ├── components/          # Componentes reutilizáveis
│   │   ├── TaskCard.tsx
│   │   ├── StatCard.tsx
│   │   └── CustomButton.tsx
│   ├── contexts/            # Context API para estado global
│   │   └── AppContext.tsx
│   ├── hooks/               # Custom hooks
│   │   ├── useTasks.ts
│   │   └── useNotifications.ts
│   ├── screens/             # Telas da aplicação
│   │   ├── HomeScreen.tsx
│   │   ├── TaskListScreen.tsx
│   │   ├── StatisticsScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── services/            # Serviços e APIs
│   │   ├── DatabaseService.ts
│   │   └── NotificationService.ts
│   ├── types/               # Definições TypeScript
│   │   └── index.ts
│   └── utils/               # Utilitários e helpers
│       └── helpers.ts
├── assets/                  # Recursos estáticos
├── android/                 # Código nativo Android (futuro)
├── .github/                 # Configurações do GitHub
└── docs/                    # Documentação adicional
```

## 🎨 Design System

### Cores Principais
- **Primary**: #6200EA (Roxo Material)
- **Secondary**: #03DAC6 (Teal)
- **Success**: #4CAF50 (Verde)
- **Warning**: #FF9800 (Laranja)
- **Error**: #F44336 (Vermelho)
- **Background**: #F5F5F5 (Cinza claro)

### Tipografia
- **Fonte**: Roboto (padrão Material Design)
- **Tamanhos**: 12px, 14px, 16px, 18px, 24px, 28px
- **Pesos**: Regular (400), Medium (500), Bold (700)

### Espaçamentos
- **Pequeno**: 8px
- **Médio**: 16px
- **Grande**: 24px
- **Extra Grande**: 32px

## 🧪 Testes

### Executar Testes
```bash
# Testes unitários
npm test
# ou
yarn test

# Testes com cobertura
npm run test:coverage
# ou
yarn test:coverage

# Testes em modo watch
npm run test:watch
# ou
yarn test:watch
```

### Estrutura de Testes
```
__tests__/
├── components/
├── hooks/
├── services/
├── utils/
└── screens/
```

## 📱 Build e Deploy

### Build de Desenvolvimento
```bash
# Preview no Expo Go
npx expo start

# Build local para Android
npx expo run:android
```

### Build de Produção
```bash
# Build APK para Android
npx expo build:android

# Build para Play Store (AAB)
npx expo build:android --type app-bundle
```

### Configurações de Build
- **Target Android**: API 28+ (Android 9+)
- **Recomendado**: Android 15 (API 35)
- **Arquiteturas**: arm64-v8a, armeabi-v7a, x86_64

## 🔧 Configuração de Desenvolvimento

### ESLint + Prettier
```json
{
  "extends": ["expo", "@react-native-community"],
  "rules": {
    "@typescript-eslint/no-unused-vars": "error",
    "react-hooks/exhaustive-deps": "warn"
  }
}
```

### TypeScript
```json
{
  "compilerOptions": {
    "strict": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@components/*": ["./src/components/*"]
    }
  }
}
```

## 📊 Performance e Otimização

### Estratégias Implementadas
- **Lazy Loading** de componentes
- **Memoização** com React.memo e useMemo
- **Otimização de imagens** com Expo Image
- **Debounce** em campos de busca
- **Paginação** para listas grandes
- **Cache** de dados frequentes

### Métricas de Performance
- **Bundle Size**: < 50MB
- **Startup Time**: < 3s
- **Memory Usage**: < 100MB
- **60 FPS** em animações

## 🔒 Segurança e Privacidade

### Princípios
- **Dados 100% locais** - nenhum dado sai do dispositivo
- **Criptografia** de dados sensíveis
- **Validação** de entrada de dados
- **Sanitização** de inputs
- **Backup seguro** opcional

### Compliance
- **LGPD** (Lei Geral de Proteção de Dados)
- **Material Design Guidelines**
- **Android Security Best Practices**

## 🚀 Roadmap e Melhorias Futuras

### Versão 1.1
- [ ] Integração com calendário do sistema
- [ ] Widget para tela inicial
- [ ] Modo offline aprimorado
- [ ] Backup automático na nuvem (opcional)

### Versão 1.2
- [ ] Colaboração em tarefas
- [ ] Templates de rotina
- [ ] Integração com assistentes de voz
- [ ] Gamificação (pontos, conquistas)

### Versão 2.0
- [ ] Versão para iOS
- [ ] Sincronização entre dispositivos
- [ ] Web app (PWA)
- [ ] API para integrações

## 🤝 Contribuindo

### Como Contribuir
1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

### Guidelines
- Siga os padrões de código (ESLint/Prettier)
- Escreva testes para novas funcionalidades
- Documente mudanças na API
- Use commits semânticos

## 🐛 Relatório de Bugs

Para reportar bugs, use o [GitHub Issues](https://github.com/seu-usuario/weekly-routine-app/issues) com:
- Descrição clara do problema
- Passos para reproduzir
- Screenshots/videos se aplicável
- Informações do dispositivo
- Logs de erro

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para detalhes.

## 👥 Equipe

- **Desenvolvedor Principal**: [Seu Nome]
- **Design UI/UX**: [Nome do Designer]
- **Arquitetura Backend**: [Nome do Backend Dev]

## 📞 Suporte

- 📧 **Email**: suporte@weeklyrotine.app
- 💬 **Discord**: [Link do Discord]
- 📱 **Telegram**: [Link do Telegram]
- 🐦 **Twitter**: [@weeklyrotine](https://twitter.com/weeklyrotine)

## 🙏 Agradecimentos

- **Material Design** pela especificação de design
- **Expo Team** pela excelente plataforma
- **React Native Community** pelo ecossistema
- **Contributors** que ajudaram no projeto

---

<div align="center">
  <p>Feito com ❤️ para ajudar você a organizar melhor sua rotina!</p>
  <p>⭐ Se este projeto te ajudou, considere dar uma estrela!</p>
</div>
