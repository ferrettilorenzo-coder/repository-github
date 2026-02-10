
export interface ReviewAnalysis {
  date: string;
  sentiment: number; // -1 to 1
  keyPhrases: string[];
  summary: string;
}

export interface AnalysisResult {
  reviews: ReviewAnalysis[];
  executiveSummary: string;
  actionableItems: string[];
  wordCloudData: { text: string; value: number; type: 'praise' | 'complaint' }[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
