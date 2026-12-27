export interface LyricsPayload {
  content: string;
}

export interface InputLyricsAnalysisRequest {
  songName: string;
  lyrics: LyricsPayload;
  username: string;
}

export interface LyricsBlock {
  original: string;
  traducao: string;
  expressao: string;
  dica_escuta: string;
}

export interface LyricsAnalysisResponse {
  blocos: LyricsBlock[];
}

export interface ExistingSongMatch {
  songName: string;
  rawText: string;
  analysis: LyricsAnalysisResponse | null;
}
