export interface OptimizedResult {
  detectedModel: string;
  strategyUsed: string;
  optimizedPrompt: string;
  explanation: string;
  variables?: string[];
}

export enum AppState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export enum TabView {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE'
}

export interface OptimizationRequest {
  rawInput: string;
}