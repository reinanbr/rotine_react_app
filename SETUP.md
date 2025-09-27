# 🚀 Guia de Setup Completo - Weekly Routine App

Este guia fornece instruções detalhadas para configurar e executar o aplicativo Weekly Routine em seu ambiente de desenvolvimento.

## 📋 Pré-requisitos

### Sistema Operacional
- **Linux** (Ubuntu 20.04+ recomendado)
- **macOS** 11+ ou **Windows** 10+ (com WSL2)

### Ferramentas Necessárias

#### 1. Node.js e npm
```bash
# Instalar Node.js 18+ (recomendado usar nvm)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18

# Verificar instalação
node --version  # deve ser v18+
npm --version   # deve ser 9+
```

#### 2. Expo CLI
```bash
# Instalar Expo CLI globalmente
npm install -g @expo/cli

# Verificar instalação
npx expo --version
```

#### 3. Android Studio (para emulador Android)
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install openjdk-11-jdk

# Baixar Android Studio de: https://developer.android.com/studio
# Seguir instruções de instalação
```

#### 4. Git
```bash
# Ubuntu/Debian
sudo apt install git

# Configurar Git (se ainda não configurado)
git config --global user.name "Seu Nome"
git config --global user.email "seu@email.com"
```

## 📱 Configuração do Android

### 1. Variáveis de Ambiente
Adicione ao seu `~/.bashrc` ou `~/.zshrc`:

```bash
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools

# Recarregar configurações
source ~/.bashrc
```

### 2. Android SDK
```bash
# Instalar componentes necessários via Android Studio:
# - Android SDK Platform 28 (Android 9.0)
# - Android SDK Platform 34 (Android 14)
# - Android SDK Build-Tools 34.0.0
# - Android Emulator
# - Android SDK Platform-Tools
```

### 3. Criar AVD (Android Virtual Device)
```bash
# Via Android Studio > AVD Manager:
# - Criar novo dispositivo virtual
# - Escolher Pixel 4 ou similar
# - Sistema: Android 14 (API 34) ou Android 9 (API 28)
# - Configurações padrão
```

## 🛠️ Instalação do Projeto

### 1. Clonar o Repositório
```bash
# Navegar para o diretório desejado
cd ~/Desktop/std/app/react_native/

# Se ainda não existe, clonar ou copiar os arquivos para:
# rotine_react_app/
```

### 2. Instalar Dependências
```bash
cd rotine_react_app

# Instalar dependências do Node.js
npm install

# Em caso de erro, limpar cache e tentar novamente
npm cache clean --force
npm install
```

### 3. Verificar Configuração
```bash
# Verificar se o Expo está funcionando
npx expo-doctor

# Se houver erros, corrigir conforme orientações
```

## 🏃‍♂️ Executando o Aplicativo

### 1. Iniciar Servidor de Desenvolvimento
```bash
# Opção 1: Comando básico
npm start

# Opção 2: Via Expo
npx expo start

# Opção 3: Com cache limpo (se houver problemas)
npx expo start -c
```

### 2. Executar no Emulador Android
```bash
# Certifique-se que o emulador está rodando
# Android Studio > AVD Manager > Play button

# Executar no Android
npm run android
# ou
npx expo start --android

# ou pressionar 'a' no terminal do Expo
```

### 3. Executar no Dispositivo Físico

#### Android
```bash
# 1. Ativar Depuração USB no dispositivo
# 2. Conectar via USB
# 3. Verificar dispositivo
adb devices

# 4. Executar
npm run android
```

#### Usando Expo Go (mais fácil)
```bash
# 1. Instalar Expo Go na Play Store/App Store
# 2. Escanear QR code mostrado no terminal
# 3. O app abrirá automaticamente no Expo Go
```

## 🧪 Executando Testes

```bash
# Testes unitários
npm test

# Testes com cobertura
npm run test:coverage

# Verificação de tipos
npm run type-check

# Linting
npm run lint
```

## 🔧 Resolução de Problemas Comuns

### 1. Erro de Dependências
```bash
# Limpar node_modules e reinstalar
rm -rf node_modules package-lock.json
npm install
```

### 2. Erro de Metro Bundler
```bash
# Limpar cache do Metro
npx expo start -c
# ou
npx react-native start --reset-cache
```

### 3. Problemas com Android
```bash
# Verificar dispositivos conectados
adb devices

# Reiniciar ADB server
adb kill-server
adb start-server

# Verificar portas em uso
lsof -i :8081
```

### 4. Problemas de Permissão (Linux)
```bash
# Dar permissões corretas para Android SDK
sudo chmod -R 755 $ANDROID_HOME
sudo chown -R $USER:$USER $ANDROID_HOME
```

### 5. Erro de Assets/Imagens
```bash
# Se houver erro de assets faltando, criar arquivos temporários:
touch assets/icon.png
touch assets/splash.png
touch assets/adaptive-icon.png
touch assets/favicon.png
touch assets/notification-icon.png
```

## 📦 Build para Produção

### 1. Build APK (Desenvolvimento)
```bash
# Build local para Android
npx expo run:android

# Build APK
npx expo build:android
```

### 2. Build para Play Store
```bash
# Build AAB (Android App Bundle)
npx expo build:android --type app-bundle
```

## 🔨 Desenvolvimento

### 1. Estrutura de Pastas
```
src/
├── components/      # Componentes reutilizáveis
├── contexts/        # Context API
├── hooks/          # Custom hooks
├── screens/        # Telas da aplicação
├── services/       # Serviços (DB, API, Notificações)
├── types/          # Definições TypeScript
└── utils/          # Utilitários e helpers
```

### 2. Comandos Úteis
```bash
# Verificar código
npm run type-check  # TypeScript
npm run lint       # ESLint

# Executar testes
npm test           # Jest

# Limpar cache
npx expo start -c  # Expo cache
rm -rf node_modules # Node modules
```

### 3. Hot Reload
- O hot reload está ativado por padrão
- Salve qualquer arquivo para ver mudanças instantâneas
- Pressione 'r' no terminal para reload manual

## 📱 Testando Funcionalidades

### 1. Navegação
- Teste todas as abas: Home, Tasks, Statistics, Settings
- Verifique transições suaves

### 2. Funcionalidades Principais
- Criar/editar/excluir tarefas
- Marcar tarefas como concluídas
- Visualizar estatísticas
- Alterar configurações

### 3. Notificações (apenas dispositivo físico)
- Lembretes de tarefas funcionam apenas em dispositivo real
- Emulador tem limitações para notificações

## 🐛 Debug

### 1. React Native Debugger
```bash
# Instalar React Native Debugger
# https://github.com/jhen0409/react-native-debugger

# Ativar debug no app (shake device ou Cmd+D)
# Selecionar "Debug with Chrome"
```

### 2. Flipper (Opcional)
```bash
# Instalar Flipper para debugging avançado
# https://fbflipper.com/
```

### 3. Logs
```bash
# Ver logs do Android
adb logcat

# Ver logs do Metro
# Logs aparecem no terminal onde rodou npm start
```

## ✅ Checklist Final

- [ ] Node.js 18+ instalado
- [ ] Android Studio configurado
- [ ] Emulador Android funcionando
- [ ] Dependências instaladas (`npm install`)
- [ ] App rodando (`npm start`)
- [ ] Navegação funcionando
- [ ] Funcionalidades básicas testadas

## 📞 Suporte

Se encontrar problemas:

1. **Consulte este guia** novamente
2. **Verifique logs** no terminal
3. **Limpe caches** e reinstale dependências
4. **Consulte documentação** do Expo e React Native
5. **Reporte bugs** no repositório do projeto

---

**🎉 Parabéns! Seu ambiente está pronto para desenvolvimento!**

Execute `npm start` e comece a desenvolver o Weekly Routine App! 📱✨
