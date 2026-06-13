/*
  # Create Sentiment Analysis Schema

  1. New Tables
    - `reviews`
      - `id` (uuid, primary key)
      - `review_text` (text) - The book review content
      - `sentiment` (text) - Sentiment label (positif/negatif)
      - `genre` (text) - Book genre
      - `created_at` (timestamp)
    
    - `predictions`
      - `id` (uuid, primary key)
      - `review_text` (text) - User input review
      - `predicted_sentiment` (text) - Predicted sentiment
      - `confidence` (numeric) - Prediction confidence score
      - `created_at` (timestamp)
    
    - `model_metrics`
      - `id` (uuid, primary key)
      - `accuracy` (numeric)
      - `precision_positive` (numeric)
      - `precision_negative` (numeric)
      - `recall_positive` (numeric)
      - `recall_negative` (numeric)
      - `confusion_matrix` (jsonb) - Store confusion matrix as JSON
      - `total_samples` (integer)
      - `positive_samples` (integer)
      - `negative_samples` (integer)
      - `created_at` (timestamp)
      - `is_current` (boolean) - Flag for current active model

  2. Security
    - Enable RLS on all tables
    - Add policies for public read access (since this is a demo website)
*/

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_text text NOT NULL,
  sentiment text NOT NULL CHECK (sentiment IN ('positif', 'negatif')),
  genre text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_text text NOT NULL,
  predicted_sentiment text NOT NULL,
  confidence numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS model_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  accuracy numeric NOT NULL,
  precision_positive numeric DEFAULT 0,
  precision_negative numeric DEFAULT 0,
  recall_positive numeric DEFAULT 0,
  recall_negative numeric DEFAULT 0,
  confusion_matrix jsonb DEFAULT '{}',
  total_samples integer DEFAULT 0,
  positive_samples integer DEFAULT 0,
  negative_samples integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  is_current boolean DEFAULT false
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE model_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read reviews"
  ON reviews FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Public can insert reviews"
  ON reviews FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Public can read predictions"
  ON predictions FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Public can insert predictions"
  ON predictions FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Public can read model metrics"
  ON model_metrics FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Public can insert model metrics"
  ON model_metrics FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Public can update model metrics"
  ON model_metrics FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);