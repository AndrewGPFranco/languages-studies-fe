export type LanguageType = 'ENGLISH' | 'PORTUGUESE';

export type SourceCardType = 'LYRICS' | 'MEMORY_CARD_FORM';

export interface CreateMemoryCardRequest {
  originalText: string;
  translatedText: string;
  language: LanguageType;
  sourceCard: SourceCardType;
  forStudies: boolean;
  username: string;
}

export interface MemoryCard {
  id: string;
  originalText: string;
  translatedText: string;
  language: LanguageType;
  sourceCard: SourceCardType;
  forStudies: boolean;
  amountTests: number;
  amountCorrect: number;
  amountErrors: number;
  createdAt: string;
}

export interface AnswersMemoryCardsRequest {
  idMemoryCard: string;
  isCorrect: boolean;
}
