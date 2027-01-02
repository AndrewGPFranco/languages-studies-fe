export type AppLocale = 'pt-BR' | 'en';

export interface Translations {
  pageTitle: string;
  brandName: string;
  logoAlt: string;
  heroTitle: string;
  heroSubtitle: string;
  controls: {
    languageGroupLabel: string;
    switchToDark: string;
    switchToLight: string;
    darkLabel: string;
    lightLabel: string;
    logout: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    identifierLabel: string;
    identifierPlaceholder: string;
    usernameLabel: string;
    usernamePlaceholder: string;
    usernameHint: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    passwordHint: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    passwordMismatch: string;
    loginSubmit: string;
    loggingIn: string;
    registerSubmit: string;
    registering: string;
    noAccountPrompt: string;
    createAccountLink: string;
    hasAccountPrompt: string;
    signInLink: string;
    invalidCredentials: string;
    conflictError: string;
    validationError: string;
    genericError: string;
  };
  nav: {
    ariaLabel: string;
    home: string;
    lyricsAnalyzer: string;
    memoryCards: string;
  };
  home: {
    title: string;
    subtitle: string;
    toolsHeading: string;
    lyricsCard: {
      title: string;
      description: string;
      cta: string;
    };
    memoryCardsCard: {
      title: string;
      description: string;
      cta: string;
    };
  };
  memoryCards: {
    title: string;
    subtitle: string;
    tabs: {
      ariaLabel: string;
      manage: string;
      study: string;
    };
    study: {
      setupTitle: string;
      setupSubtitle: string;
      quantityLabel: string;
      cardsUnit: string;
      startRound: string;
      loadingRound: string;
      emptyTitle: string;
      emptySubtitle: string;
      goToManage: string;
      progressOf: string;
      endRound: string;
      frontLabel: string;
      backLabel: string;
      showAnswer: string;
      spaceHint: string;
      answerWrong: string;
      answerCorrect: string;
      shortcutWrong: string;
      shortcutCorrect: string;
      keepForStudiesLabel: string;
      keepForStudiesHint: string;
      savingResults: string;
      resultsSavedFallback: string;
      retrySave: string;
      summaryEyebrow: string;
      summaryTitle: string;
      accuracyLabel: string;
      reviewedLabel: string;
      missedHeading: string;
      newRound: string;
      reviewMissed: string;
      backToCards: string;
      loadError: string;
      answerError: string;
    };
    form: {
      heading: string;
      usernameLabel: string;
      usernamePlaceholder: string;
      languageLabel: string;
      languageEnglish: string;
      languagePortuguese: string;
      originalTextLabel: string;
      originalTextPlaceholder: string;
      translatedTextLabel: string;
      translatedTextPlaceholder: string;
      forStudiesLabel: string;
      forStudiesHint: string;
      clear: string;
      submit: string;
      submitting: string;
    };
    preview: {
      heading: string;
      originalLabel: string;
      translatedLabel: string;
      originalPlaceholder: string;
      translatedPlaceholder: string;
      forStudiesBadge: string;
      savedOnlyBadge: string;
    };
    list: {
      regionLabel: string;
      heading: string;
      cardSingular: string;
      cardPlural: string;
      hideTranslation: string;
      showTranslation: string;
      hideAllTranslations: string;
      showAllTranslations: string;
      refresh: string;
      loadingTitle: string;
      loadingSubtitle: string;
      sourceForm: string;
      sourceLyrics: string;
      testsLabel: string;
      correctLabel: string;
      errorsLabel: string;
      pageLabel: string;
      pageSizeLabel: string;
      previousPage: string;
      nextPage: string;
      emptyPageTitle: string;
      emptyPageSubtitle: string;
      backToPreviousPage: string;
    };
    empty: {
      title: string;
      subtitle: string;
    };
    feedback: {
      savedFallback: string;
    };
    errors: {
      unreachable: string;
      serverError: string;
      invalidCard: string;
      generic: string;
      loadFailed: string;
    };
  };
  form: {
    songNameLabel: string;
    songNamePlaceholder: string;
    usernameLabel: string;
    usernamePlaceholder: string;
    label: string;
    placeholder: string;
    characters: string;
    clear: string;
    analyze: string;
    analyzing: string;
  };
  loading: {
    title: string;
    subtitle: string;
  };
  empty: {
    title: string;
    subtitle: string;
  };
  results: {
    regionLabel: string;
    stanzaSingular: string;
    stanzaPlural: string;
    hideAllTranslations: string;
    showAllTranslations: string;
    expandReader: string;
    chooseAnotherSong: string;
  };
  card: {
    stanzaPrefix: string;
    hideTranslation: string;
    showTranslation: string;
    createCard: string;
    createCardFromSelection: string;
    selectionHint: string;
    originalLabel: string;
    originalAriaLabel: string;
    translationLabel: string;
    translationAriaLabel: string;
    expressionsTitle: string;
    expressionsAriaLabel: string;
    listeningTipTitle: string;
    listeningTipAriaLabel: string;
  };
  createCardModal: {
    eyebrow: string;
    title: string;
    subtitle: string;
    cancel: string;
    viewCardsLink: string;
    dismissNotice: string;
    translating: string;
    translateWithAi: string;
    translationError: string;
    retryTranslation: string;
  };
  errors: {
    emptyBlocks: string;
    unreachable: string;
    serverError: string;
    invalidLyrics: string;
    generic: string;
  };
  savedLyrics: {
    heading: string;
    subtitle: string;
    refresh: string;
    loading: string;
    empty: string;
    emptyPage: string;
    loadError: string;
    previousPage: string;
    nextPage: string;
    pageLabel: string;
  };
  existingModal: {
    eyebrow: string;
    title: string;
    descriptionPrefix: string;
    descriptionSuffix: string;
    confirm: string;
    cancel: string;
  };
}

export const TRANSLATIONS: Record<AppLocale, Translations> = {
  'pt-BR': {
    pageTitle: 'Languages Studies',
    brandName: 'Languages Studies',
    logoAlt: 'Logo Languages Studies',
    heroTitle: 'Análise de Letras para Listening',
    heroSubtitle:
      'Cole a letra de uma música em inglês para receber a tradução natural por estrofe, expressões importantes e dicas práticas de pronúncia e escuta.',
    controls: {
      languageGroupLabel: 'Idioma da interface',
      switchToDark: 'Ativar modo escuro',
      switchToLight: 'Ativar modo claro',
      darkLabel: 'Escuro',
      lightLabel: 'Claro',
      logout: 'Sair',
    },
    auth: {
      loginTitle: 'Entrar na sua conta',
      loginSubtitle: 'Acesse suas letras analisadas e cards de memória salvos.',
      registerTitle: 'Criar conta',
      registerSubtitle: 'Cadastre-se para salvar suas análises de letras e praticar com cards.',
      identifierLabel: 'Usuário ou e-mail',
      identifierPlaceholder: 'Seu usuário ou e-mail',
      usernameLabel: 'Usuário',
      usernamePlaceholder: 'ex.: andrew_dev',
      usernameHint: '3 a 25 caracteres: letras, números, ".", "-" ou "_".',
      emailLabel: 'E-mail',
      emailPlaceholder: 'voce@exemplo.com',
      passwordLabel: 'Senha',
      passwordPlaceholder: 'Sua senha',
      passwordHint: 'Mínimo de 6 caracteres.',
      confirmPasswordLabel: 'Confirmar senha',
      confirmPasswordPlaceholder: 'Repita sua senha',
      passwordMismatch: 'As senhas não coincidem.',
      loginSubmit: 'Entrar',
      loggingIn: 'Entrando...',
      registerSubmit: 'Criar conta',
      registering: 'Criando conta...',
      noAccountPrompt: 'Ainda não tem uma conta?',
      createAccountLink: 'Cadastre-se',
      hasAccountPrompt: 'Já tem uma conta?',
      signInLink: 'Fazer login',
      invalidCredentials: 'Usuário/e-mail ou senha inválidos.',
      conflictError: 'Este usuário ou e-mail já está cadastrado.',
      validationError: 'Verifique os dados preenchidos e tente novamente.',
      genericError: 'Não foi possível concluir a autenticação. Tente novamente.',
    },
    nav: {
      ariaLabel: 'Navegação principal',
      home: 'Início',
      lyricsAnalyzer: 'Análise de Letras',
      memoryCards: 'Cards de Memória',
    },
    home: {
      title: 'Estude idiomas na prática',
      subtitle:
        'Escolha uma ferramenta abaixo para começar a praticar vocabulário, compreensão e listening.',
      toolsHeading: 'Ferramentas disponíveis',
      lyricsCard: {
        title: 'Análise de Letras',
        description:
          'Cole a letra de uma música em inglês para ver a tradução natural por estrofe, expressões úteis e dicas de pronúncia e escuta.',
        cta: 'Abrir análise de letras',
      },
      memoryCardsCard: {
        title: 'Cards de Memória',
        description:
          'Crie cards personalizados com frases ou palavras e suas traduções para montar sua fila de estudos e revisão.',
        cta: 'Criar cards de memória',
      },
    },
    memoryCards: {
      title: 'Cards de Memória',
      subtitle:
        'Cadastre palavras, expressões ou frases com tradução para reforçar sua memorização e construir sua base de estudos.',
      tabs: {
        ariaLabel: 'Modos de cards de memória',
        manage: 'Gerenciar cards',
        study: 'Praticar (Anki)',
      },
      study: {
        setupTitle: 'Rodada de Estudos',
        setupSubtitle:
          'Escolha quantos cards deseja revisar nesta rodada. Veja a frente, tente lembrar a tradução e marque se acertou ou errou.',
        quantityLabel: 'Quantidade de cards na rodada',
        cardsUnit: 'cards',
        startRound: 'Iniciar rodada',
        loadingRound: 'Carregando rodada...',
        emptyTitle: 'Nenhum card disponível para estudo',
        emptySubtitle:
          'Cadastre novos cards com a opção "Incluir na fila de estudos" marcada para iniciar uma rodada.',
        goToManage: 'Ir para gerenciar cards',
        progressOf: 'de',
        endRound: 'Encerrar rodada',
        frontLabel: 'Frente (Original)',
        backLabel: 'Verso (Tradução)',
        showAnswer: 'Mostrar resposta',
        spaceHint: 'Atalho: Espaço ou Enter para revelar',
        answerWrong: 'Errei',
        answerCorrect: 'Acertei',
        shortcutWrong: 'Tecla 1',
        shortcutCorrect: 'Tecla 2',
        keepForStudiesLabel: 'Manter este card para estudos',
        keepForStudiesHint: 'Desmarque se já dominou este card e não quiser revisá-lo novamente.',
        savingResults: 'Enviando resultados da rodada...',
        resultsSavedFallback: 'Resultados da rodada salvos com sucesso.',
        retrySave: 'Tentar enviar novamente',
        summaryEyebrow: 'Rodada concluída',
        summaryTitle: 'Resumo da sua revisão',
        accuracyLabel: 'Aproveitamento',
        reviewedLabel: 'Revisados',
        missedHeading: 'Cards para reforçar',
        newRound: 'Nova rodada',
        reviewMissed: 'Revisar errados agora',
        backToCards: 'Voltar aos cards',
        loadError: 'Não foi possível iniciar a rodada de estudos. Verifique se a API está disponível.',
        answerError: 'Não foi possível registrar a resposta deste card. Tente novamente.',
      },
      form: {
        heading: 'Novo card de memória',
        usernameLabel: 'Usuário',
        usernamePlaceholder: 'Seu nome de usuário',
        languageLabel: 'Idioma original',
        languageEnglish: 'Inglês',
        languagePortuguese: 'Português',
        originalTextLabel: 'Texto original',
        originalTextPlaceholder: 'Ex.: Break a leg! / Como você está?',
        translatedTextLabel: 'Texto traduzido',
        translatedTextPlaceholder: 'Ex.: Boa sorte! / How are you?',
        forStudiesLabel: 'Incluir na fila de estudos',
        forStudiesHint: 'Cards marcados ficam disponíveis para sessões futuras de revisão.',
        clear: 'Limpar',
        submit: 'Salvar card',
        submitting: 'Salvando...',
      },
      preview: {
        heading: 'Pré-visualização do card',
        originalLabel: 'Original',
        translatedLabel: 'Tradução',
        originalPlaceholder: 'Digite o texto original ao lado...',
        translatedPlaceholder: 'Digite a tradução ao lado...',
        forStudiesBadge: 'Para estudos',
        savedOnlyBadge: 'Apenas salvo',
      },
      list: {
        regionLabel: 'Pré-visualização e lista de cards salvos',
        heading: 'Cards salvos',
        cardSingular: 'card nesta página',
        cardPlural: 'cards nesta página',
        hideTranslation: 'Ocultar tradução',
        showTranslation: 'Mostrar tradução',
        hideAllTranslations: 'Ocultar traduções',
        showAllTranslations: 'Mostrar traduções',
        refresh: 'Atualizar',
        loadingTitle: 'Carregando cards de memória...',
        loadingSubtitle: 'Buscando seus cards salvos no servidor.',
        sourceForm: 'Formulário',
        sourceLyrics: 'Letra de música',
        testsLabel: 'Testes',
        correctLabel: 'Acertos',
        errorsLabel: 'Erros',
        pageLabel: 'Página',
        pageSizeLabel: 'Por página',
        previousPage: 'Anterior',
        nextPage: 'Próxima',
        emptyPageTitle: 'Nenhum card nesta página',
        emptyPageSubtitle: 'Você chegou ao fim da lista de cards salvos.',
        backToPreviousPage: 'Voltar para página anterior',
      },
      empty: {
        title: 'Nenhum card cadastrado ainda',
        subtitle:
          'Preencha o texto original e a tradução ao lado para visualizar o card em tempo real e salvá-lo na sua base de estudos.',
      },
      feedback: {
        savedFallback: 'Card de memória salvo com sucesso.',
      },
      errors: {
        unreachable:
          'Não foi possível conectar à API. Verifique se o backend está rodando em http://localhost:8080.',
        serverError: 'Erro interno no servidor ao salvar o card. Tente novamente em instantes.',
        invalidCard:
          'Verifique os campos: texto original e tradução (até 500 caracteres cada).',
        generic: 'Não foi possível salvar o card de memória. Tente novamente.',
        loadFailed: 'Não foi possível carregar os cards salvos. Tente novamente.',
      },
    },
    form: {
      songNameLabel: 'Nome da música',
      songNamePlaceholder: 'Ex.: Butterfly Fly Away',
      usernameLabel: 'Usuário',
      usernamePlaceholder: 'Seu nome de usuário',
      label: 'Letra da música (em inglês)',
      placeholder: 'Cole aqui a letra ou um trecho da música em inglês...',
      characters: 'caracteres',
      clear: 'Limpar',
      analyze: 'Analisar letra',
      analyzing: 'Analisando...',
    },
    loading: {
      title: 'Analisando estrofes e dicas de listening...',
      subtitle: 'Isso pode levar alguns segundos enquanto a IA processa a letra.',
    },
    empty: {
      title: 'Sua análise aparecerá aqui',
      subtitle:
        'Cole uma letra em inglês ao lado e clique em "Analisar letra" para visualizar as estrofes, expressões idiomáticas e dicas de listening.',
    },
    results: {
      regionLabel: 'Resultado da análise',
      stanzaSingular: 'estrofe analisada',
      stanzaPlural: 'estrofes analisadas',
      hideAllTranslations: 'Ocultar todas as traduções',
      showAllTranslations: 'Mostrar todas as traduções',
      expandReader: 'Maximizar leitura',
      chooseAnotherSong: 'Escolher outra música',
    },
    card: {
      stanzaPrefix: 'Estrofe',
      hideTranslation: 'Ocultar tradução',
      showTranslation: 'Mostrar tradução',
      createCard: 'Criar card',
      createCardFromSelection: 'Criar card do trecho',
      selectionHint: 'Trecho selecionado',
      originalLabel: 'Original (EN)',
      originalAriaLabel: 'Original em inglês',
      translationLabel: 'Tradução (PT-BR)',
      translationAriaLabel: 'Tradução em português',
      expressionsTitle: 'Expressões & Vocabulário',
      expressionsAriaLabel: 'Expressões e vocabulário',
      listeningTipTitle: 'Dica de Listening',
      listeningTipAriaLabel: 'Dica de listening',
    },
    createCardModal: {
      eyebrow: 'Card a partir da letra',
      title: 'Criar card de memória',
      subtitle: 'Ajuste o trecho original e a tradução antes de salvar na sua base de estudos.',
      cancel: 'Cancelar',
      viewCardsLink: 'Ver meus cards',
      dismissNotice: 'Fechar aviso',
      translating: 'Traduzindo trecho com IA...',
      translateWithAi: 'Traduzir com IA',
      translationError: 'Não foi possível traduzir automaticamente. Você pode tentar novamente ou digitar a tradução.',
      retryTranslation: 'Tentar traduzir novamente',
    },
    errors: {
      emptyBlocks: 'A API não retornou blocos de análise para esta letra.',
      unreachable:
        'Não foi possível conectar à API. Verifique se o backend está rodando em http://localhost:8080.',
      serverError: 'Erro interno no servidor ao analisar a letra. Tente novamente em instantes.',
      invalidLyrics: 'Preencha o nome da música (até 50 caracteres) e a letra.',
      generic: 'Não foi possível concluir a análise da letra. Tente novamente.',
    },
    savedLyrics: {
      heading: 'Letras já traduzidas',
      subtitle: 'Clique em uma música para abrir a análise salva.',
      refresh: 'Atualizar',
      loading: 'Carregando letras...',
      empty: 'Nenhuma letra traduzida encontrada na base.',
      emptyPage: 'Nenhuma letra nesta página.',
      loadError: 'Não foi possível carregar as letras salvas.',
      previousPage: 'Anterior',
      nextPage: 'Próxima',
      pageLabel: 'Página',
    },
    existingModal: {
      eyebrow: 'Encontrado na base',
      title: 'Música já disponível na base de dados',
      descriptionPrefix: 'Encontramos a letra de',
      descriptionSuffix: 'em nossa base de dados. Gostaria de utilizá-la agora?',
      confirm: 'Sim, utilizar',
      cancel: 'Não, obrigado',
    },
  },
  en: {
    pageTitle: 'Languages Studies',
    brandName: 'Languages Studies',
    logoAlt: 'Languages Studies logo',
    heroTitle: 'Lyrics Analyzer for Listening',
    heroSubtitle:
      'Paste English song lyrics to get a natural stanza-by-stanza translation, key expressions, and practical pronunciation and listening tips.',
    controls: {
      languageGroupLabel: 'Interface language',
      switchToDark: 'Enable dark mode',
      switchToLight: 'Enable light mode',
      darkLabel: 'Dark',
      lightLabel: 'Light',
      logout: 'Log out',
    },
    auth: {
      loginTitle: 'Sign in to your account',
      loginSubtitle: 'Access your analyzed lyrics and saved memory cards.',
      registerTitle: 'Create an account',
      registerSubtitle: 'Sign up to save your lyrics analyses and practice with flashcards.',
      identifierLabel: 'Username or email',
      identifierPlaceholder: 'Your username or email',
      usernameLabel: 'Username',
      usernamePlaceholder: 'e.g. andrew_dev',
      usernameHint: '3 to 25 characters: letters, numbers, ".", "-", or "_".',
      emailLabel: 'Email',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Your password',
      passwordHint: 'At least 6 characters.',
      confirmPasswordLabel: 'Confirm password',
      confirmPasswordPlaceholder: 'Repeat your password',
      passwordMismatch: 'Passwords do not match.',
      loginSubmit: 'Sign in',
      loggingIn: 'Signing in...',
      registerSubmit: 'Create account',
      registering: 'Creating account...',
      noAccountPrompt: "Don't have an account?",
      createAccountLink: 'Sign up',
      hasAccountPrompt: 'Already have an account?',
      signInLink: 'Sign in',
      invalidCredentials: 'Invalid username/email or password.',
      conflictError: 'This username or email is already registered.',
      validationError: 'Please check the form fields and try again.',
      genericError: 'Could not complete authentication. Please try again.',
    },
    nav: {
      ariaLabel: 'Main navigation',
      home: 'Home',
      lyricsAnalyzer: 'Lyrics Analyzer',
      memoryCards: 'Memory Cards',
    },
    home: {
      title: 'Practice languages with real context',
      subtitle:
        'Choose a tool below to start practicing vocabulary, comprehension, and listening.',
      toolsHeading: 'Available tools',
      lyricsCard: {
        title: 'Lyrics Analyzer',
        description:
          'Paste English song lyrics to get stanza-by-stanza translations, useful expressions, and pronunciation and listening tips.',
        cta: 'Open lyrics analyzer',
      },
      memoryCardsCard: {
        title: 'Memory Cards',
        description:
          'Create custom flashcards with phrases or vocabulary and their translations to build your study and review queue.',
        cta: 'Create memory cards',
      },
    },
    memoryCards: {
      title: 'Memory Cards',
      subtitle:
        'Save words, expressions, or sentences with their translations to strengthen retention and grow your study deck.',
      tabs: {
        ariaLabel: 'Memory cards modes',
        manage: 'Manage cards',
        study: 'Practice (Anki)',
      },
      study: {
        setupTitle: 'Study Round',
        setupSubtitle:
          'Choose how many cards to review in this round. Read the front, recall the translation, and mark whether you got it right.',
        quantityLabel: 'Cards per round',
        cardsUnit: 'cards',
        startRound: 'Start round',
        loadingRound: 'Loading round...',
        emptyTitle: 'No cards available for study',
        emptySubtitle:
          'Add cards with "Include in study queue" checked to start a review round.',
        goToManage: 'Go to manage cards',
        progressOf: 'of',
        endRound: 'End round',
        frontLabel: 'Front (Original)',
        backLabel: 'Back (Translation)',
        showAnswer: 'Show answer',
        spaceHint: 'Shortcut: Space or Enter to reveal',
        answerWrong: 'Again (Missed)',
        answerCorrect: 'Good (Correct)',
        shortcutWrong: 'Key 1',
        shortcutCorrect: 'Key 2',
        keepForStudiesLabel: 'Keep this card for studies',
        keepForStudiesHint: 'Uncheck if you already mastered this card and no longer want to review it.',
        savingResults: 'Saving round results...',
        resultsSavedFallback: 'Round results saved successfully.',
        retrySave: 'Retry saving',
        summaryEyebrow: 'Round complete',
        summaryTitle: 'Review summary',
        accuracyLabel: 'Accuracy',
        reviewedLabel: 'Reviewed',
        missedHeading: 'Cards to reinforce',
        newRound: 'New round',
        reviewMissed: 'Review missed cards now',
        backToCards: 'Back to cards',
        loadError: 'Could not start the study round. Make sure the API is available.',
        answerError: 'Could not record the answer for this card. Please try again.',
      },
      form: {
        heading: 'New memory card',
        usernameLabel: 'Username',
        usernamePlaceholder: 'Your username',
        languageLabel: 'Original language',
        languageEnglish: 'English',
        languagePortuguese: 'Portuguese',
        originalTextLabel: 'Original text',
        originalTextPlaceholder: 'e.g. Break a leg! / Como você está?',
        translatedTextLabel: 'Translated text',
        translatedTextPlaceholder: 'e.g. Good luck! / How are you?',
        forStudiesLabel: 'Include in study queue',
        forStudiesHint: 'Checked cards will be included in upcoming review sessions.',
        clear: 'Clear',
        submit: 'Save card',
        submitting: 'Saving...',
      },
      preview: {
        heading: 'Card preview',
        originalLabel: 'Original',
        translatedLabel: 'Translation',
        originalPlaceholder: 'Type the original text on the left...',
        translatedPlaceholder: 'Type the translation on the left...',
        forStudiesBadge: 'For studies',
        savedOnlyBadge: 'Saved only',
      },
      list: {
        regionLabel: 'Card preview and saved cards list',
        heading: 'Saved cards',
        cardSingular: 'card on this page',
        cardPlural: 'cards on this page',
        hideTranslation: 'Hide translation',
        showTranslation: 'Show translation',
        hideAllTranslations: 'Hide translations',
        showAllTranslations: 'Show translations',
        refresh: 'Refresh',
        loadingTitle: 'Loading memory cards...',
        loadingSubtitle: 'Fetching your saved cards from the server.',
        sourceForm: 'Form',
        sourceLyrics: 'Song lyrics',
        testsLabel: 'Tests',
        correctLabel: 'Correct',
        errorsLabel: 'Errors',
        pageLabel: 'Page',
        pageSizeLabel: 'Per page',
        previousPage: 'Previous',
        nextPage: 'Next',
        emptyPageTitle: 'No cards on this page',
        emptyPageSubtitle: 'You have reached the end of your saved cards.',
        backToPreviousPage: 'Back to previous page',
      },
      empty: {
        title: 'No cards saved yet',
        subtitle:
          'Fill in the original text and translation on the left to preview your flashcard in real time and save it to your study deck.',
      },
      feedback: {
        savedFallback: 'Memory card saved successfully.',
      },
      errors: {
        unreachable:
          'Could not connect to the API. Make sure the backend is running at http://localhost:8080.',
        serverError: 'Internal server error while saving the card. Please try again shortly.',
        invalidCard:
          'Please check the fields: original text and translation (up to 500 characters each).',
        generic: 'Could not save the memory card. Please try again.',
        loadFailed: 'Could not load saved memory cards. Please try again.',
      },
    },
    form: {
      songNameLabel: 'Song name',
      songNamePlaceholder: 'e.g. Butterfly Fly Away',
      usernameLabel: 'Username',
      usernamePlaceholder: 'Your username',
      label: 'Song lyrics (in English)',
      placeholder: 'Paste the full lyrics or an excerpt in English here...',
      characters: 'characters',
      clear: 'Clear',
      analyze: 'Analyze lyrics',
      analyzing: 'Analyzing...',
    },
    loading: {
      title: 'Analyzing stanzas and listening tips...',
      subtitle: 'This may take a few seconds while AI processes the lyrics.',
    },
    empty: {
      title: 'Your analysis will appear here',
      subtitle:
        'Paste English lyrics on the left and click "Analyze lyrics" to see stanza translations, expressions, and listening tips.',
    },
    results: {
      regionLabel: 'Analysis results',
      stanzaSingular: 'stanza analyzed',
      stanzaPlural: 'stanzas analyzed',
      hideAllTranslations: 'Hide all translations',
      showAllTranslations: 'Show all translations',
      expandReader: 'Maximize reading',
      chooseAnotherSong: 'Choose another song',
    },
    card: {
      stanzaPrefix: 'Stanza',
      hideTranslation: 'Hide translation',
      showTranslation: 'Show translation',
      createCard: 'Create card',
      createCardFromSelection: 'Create card from selection',
      selectionHint: 'Selected excerpt',
      originalLabel: 'Original (EN)',
      originalAriaLabel: 'Original in English',
      translationLabel: 'Translation (PT-BR)',
      translationAriaLabel: 'Translation in Portuguese',
      expressionsTitle: 'Expressions & Vocabulary',
      expressionsAriaLabel: 'Expressions and vocabulary',
      listeningTipTitle: 'Listening Tip',
      listeningTipAriaLabel: 'Listening tip',
    },
    createCardModal: {
      eyebrow: 'Card from lyrics',
      title: 'Create memory card',
      subtitle: 'Adjust the original excerpt and translation before saving to your study deck.',
      cancel: 'Cancel',
      viewCardsLink: 'View my cards',
      dismissNotice: 'Dismiss notice',
      translating: 'Translating excerpt with AI...',
      translateWithAi: 'Translate with AI',
      translationError: 'Could not translate automatically. You can retry or type the translation manually.',
      retryTranslation: 'Retry translation',
    },
    errors: {
      emptyBlocks: 'The API did not return any analysis blocks for these lyrics.',
      unreachable:
        'Could not connect to the API. Make sure the backend is running at http://localhost:8080.',
      serverError: 'Internal server error while analyzing the lyrics. Please try again shortly.',
      invalidLyrics: 'Please provide the song name (up to 50 characters) and lyrics.',
      generic: 'Could not complete the lyrics analysis. Please try again.',
    },
    savedLyrics: {
      heading: 'Translated lyrics',
      subtitle: 'Click a song to open its saved analysis.',
      refresh: 'Refresh',
      loading: 'Loading lyrics...',
      empty: 'No translated lyrics found in the database.',
      emptyPage: 'No lyrics on this page.',
      loadError: 'Could not load saved lyrics.',
      previousPage: 'Previous',
      nextPage: 'Next',
      pageLabel: 'Page',
    },
    existingModal: {
      eyebrow: 'Found in database',
      title: 'Song already available in our database',
      descriptionPrefix: 'We found the lyrics for',
      descriptionSuffix: 'in our database. Would you like to use it now?',
      confirm: 'Yes, use it',
      cancel: 'No, thanks',
    },
  },
};
