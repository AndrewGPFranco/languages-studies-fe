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
  };
  nav: {
    ariaLabel: string;
    home: string;
    lyricsAnalyzer: string;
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
    originalLabel: string;
    originalAriaLabel: string;
    translationLabel: string;
    translationAriaLabel: string;
    expressionsTitle: string;
    expressionsAriaLabel: string;
    listeningTipTitle: string;
    listeningTipAriaLabel: string;
  };
  errors: {
    emptyBlocks: string;
    unreachable: string;
    serverError: string;
    invalidLyrics: string;
    generic: string;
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
    },
    nav: {
      ariaLabel: 'Navegação principal',
      home: 'Início',
      lyricsAnalyzer: 'Análise de Letras',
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
      originalLabel: 'Original (EN)',
      originalAriaLabel: 'Original em inglês',
      translationLabel: 'Tradução (PT-BR)',
      translationAriaLabel: 'Tradução em português',
      expressionsTitle: 'Expressões & Vocabulário',
      expressionsAriaLabel: 'Expressões e vocabulário',
      listeningTipTitle: 'Dica de Listening',
      listeningTipAriaLabel: 'Dica de listening',
    },
    errors: {
      emptyBlocks: 'A API não retornou blocos de análise para esta letra.',
      unreachable:
        'Não foi possível conectar à API. Verifique se o backend está rodando em http://localhost:8080.',
      serverError: 'Erro interno no servidor ao analisar a letra. Tente novamente em instantes.',
      invalidLyrics:
        'Preencha o nome da música (até 50 caracteres), o usuário (até 25 caracteres) e a letra.',
      generic: 'Não foi possível concluir a análise da letra. Tente novamente.',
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
    },
    nav: {
      ariaLabel: 'Main navigation',
      home: 'Home',
      lyricsAnalyzer: 'Lyrics Analyzer',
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
      originalLabel: 'Original (EN)',
      originalAriaLabel: 'Original in English',
      translationLabel: 'Translation (PT-BR)',
      translationAriaLabel: 'Translation in Portuguese',
      expressionsTitle: 'Expressions & Vocabulary',
      expressionsAriaLabel: 'Expressions and vocabulary',
      listeningTipTitle: 'Listening Tip',
      listeningTipAriaLabel: 'Listening tip',
    },
    errors: {
      emptyBlocks: 'The API did not return any analysis blocks for these lyrics.',
      unreachable:
        'Could not connect to the API. Make sure the backend is running at http://localhost:8080.',
      serverError: 'Internal server error while analyzing the lyrics. Please try again shortly.',
      invalidLyrics:
        'Please provide the song name (up to 50 characters), username (up to 25 characters), and lyrics.',
      generic: 'Could not complete the lyrics analysis. Please try again.',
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
