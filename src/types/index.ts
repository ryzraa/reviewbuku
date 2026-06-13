export interface Stats {
  total: number;
  positive: number;
  negative: number;
  genres: Record<string, number>;
}

export interface Review {
  id: number | string;
  review_text: string;
  sentiment: string;
  genre?: string;
  judul_buku?: string;
}

export interface ModelMetrics {
  accuracy: number;
  precision_positive: number;
  precision_negative: number;
  recall_positive: number;
  recall_negative: number;
  f1_positive?: number;
  f1_negative?: number;
  f1_macro?: number;
  confusion_matrix: number[][];
  labels?: string[];
  total_samples: number;
  train_size?: number;
  test_size?: number;
  positive_samples: number;
  negative_samples: number;
  classification_report?: Record<string, any>;
}

export interface PredictionResult {
  sentiment: string;
  confidence: number;
  confidence_label: string;
  processed_text: string;
  original_text: string;
}