export interface ResearchOverview {
  title: string;
  author: string;
  institution: string;
  year: number;
  dataset: {
    total_rows: number;
    total_features: number;
    target: string;
  };
  class_distribution: {
    "0": number;
    "1": number;
    ratio: string;
  };
  best_model: {
    scenario: number;
    recall: number;
    f1: number;
    auc: number;
  };
}

export interface EdaStats {
  missing_values: Record<string, number>;
  correlations: Record<string, number>;
  descriptive_stats: Record<string, {
    min: number;
    max: number;
    mean: number;
    median: number;
    std: number;
  }>;
  class_distribution: {
    label: string;
    value: number;
    pct: number;
  }[];
  distributions: Record<string, { bin: string; count: number }[]>;
}

export interface PreprocessingData {
  imputation_strategy: Record<string, any>;
  table_comparison: {
    feature: string;
    raw_missing: number;
    raw_mean: number;
    raw_range: string;
    imputed_mean: number;
    imputed_range: string;
    scaling_mean: number;
    scaling_std: number;
  }[];
  samples: {
    before: Record<string, number | null>[];
    after: Record<string, number>[];
  };
}

export interface AdasynData {
  before: {
    train: Record<string, number>;
    test: Record<string, number>;
  };
  after: {
    train: Record<string, number>;
    ratio_before: number;
    ratio_after: number;
    synthetic_added: number;
    total_train_before: number;
    total_train_after: number;
  };
}

export interface FeatureImportanceItem {
  rank: number;
  name: string;
  label: string;
  score: number;
  category: string;
}

export interface FeaturesData {
  features: FeatureImportanceItem[];
  total_coverage: number;
}

export interface ModelScenario {
  id: number;
  adasyn: boolean;
  tuning: boolean;
  feature_sel: boolean;
  recall: number;
  precision: number;
  f1: number;
  auc: number;
  accuracy: number;
  is_best?: boolean;
}

export interface RocPoint {
  fpr: number;
  tpr: number;
}

export interface RocData {
  roc_points: RocPoint[];
  auc: number;
  baseline: RocPoint[];
}

export interface PredictResponse {
  prediction: number;
  probability_risk: number;
  probability_safe: number;
  risk_level: string;
  top_risk_factors: {
    factor: string;
    label: string;
    value: number;
    threshold?: string | number;
    concern?: string;
    info: string;
  }[];
  disclaimer: string;
}

export interface HyperparametersData {
  method: string;
  iterations: number;
  scoring: string;
  optimal: {
    max_depth: number;
    learning_rate: number;
    n_estimators: number;
    subsample: number;
    colsample_bytree: number;
    gamma: number;
    reg_alpha: number;
    reg_lambda: number;
  };
}
