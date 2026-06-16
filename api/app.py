from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib
import os
import re
import math
import numpy as np
import sklearn

app = Flask(__name__)

# Untuk awal deploy, CORS dibuka agar frontend Railway bisa akses backend.
# Kalau sudah punya domain frontend, bisa batasi dengan env FRONTEND_URL.
frontend_url = os.environ.get("FRONTEND_URL")
if frontend_url:
    CORS(app, origins=[frontend_url])
else:
    CORS(app)

# =========================
# PATH FILE
# =========================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATASET_PATH = os.path.join(BASE_DIR, "dataset_buku_clean.csv")
MODEL_PATH = os.path.join(BASE_DIR, "svm_goodreads_sentiment_model.pkl")
VECTORIZER_PATH = os.path.join(BASE_DIR, "tfidf_vectorizer.pkl")
METRICS_PATH = os.path.join(BASE_DIR, "metrics.pkl")


# =========================
# HELPER FILE
# =========================

def file_must_exist(path, label):
    if not os.path.exists(path):
        raise FileNotFoundError(f"{label} tidak ditemukan: {path}")


def load_dataset(path):
    df = pd.read_csv(path)

    # fallback kalau separator ternyata ;
    if len(df.columns) == 1:
        df = pd.read_csv(path, sep=";")

    return df


def normalize_columns(df):
    df.columns = [col.strip().lower() for col in df.columns]
    return df


def get_column_name(candidates, columns):
    for col in candidates:
        if col in columns:
            return col
    return None


def make_json_safe(value):
    """Agar jsonify aman untuk numpy array, numpy number, NaN, dan pandas object."""
    if isinstance(value, dict):
        return {str(k): make_json_safe(v) for k, v in value.items()}

    if isinstance(value, list):
        return [make_json_safe(v) for v in value]

    if isinstance(value, tuple):
        return [make_json_safe(v) for v in value]

    if isinstance(value, np.ndarray):
        return make_json_safe(value.tolist())

    if isinstance(value, (np.integer,)):
        return int(value)

    if isinstance(value, (np.floating,)):
        if math.isnan(float(value)):
            return None
        return float(value)

    if not isinstance(value, (list, dict, tuple, np.ndarray)):
        try:
            if pd.isna(value):
                return None
        except Exception:
            pass

    return value


# =========================
# PREPROCESSING TANPA SASTRAWI
# =========================

slang_dict = {
    "bangett": "banget",
    "bangettt": "banget",
    "bgtt": "banget",
    "bgt": "banget",

    "gk": "tidak",
    "ga": "tidak",
    "gak": "tidak",
    "ngga": "tidak",
    "nggak": "tidak",
    "tdk": "tidak",

    "tp": "tapi",
    "krn": "karena",
    "sm": "sama",
    "sbnrnya": "sebenarnya",

    "rekomen": "rekomendasi",
    "rekomended": "rekomendasi",
    "recommended": "rekomendasi",

    "bosen": "bosan",
    "bosenn": "bosan",
    "ngebosenin": "membosankan",
    "boring": "membosankan",

    "worth": "layak",
    "worthit": "layak",
    "amazing": "bagus",
    "bad": "buruk",

    "plotwist": "plot twist",
    "plotwits": "plot twist"
}


def reduce_elongated_word(text):
    """
    Contoh:
    sukaaaa -> sukaa
    bangettt -> bangett
    """
    return re.sub(r"(.)\1{2,}", r"\1\1", text)


def normalize_slang(text):
    words = text.split()
    normalized_words = [slang_dict.get(word, word) for word in words]
    return " ".join(normalized_words)


def preprocess_text(text):
    text = str(text).lower()

    text = reduce_elongated_word(text)

    text = re.sub(r"http\S+|www\S+", " ", text)
    text = re.sub(r"@\w+|#\w+", " ", text)

    # hanya huruf dan spasi
    text = re.sub(r"[^a-zA-Z\s]", " ", text)

    text = re.sub(r"\s+", " ", text).strip()

    text = normalize_slang(text)

    return text


# =========================
# CEK FILE
# =========================

file_must_exist(DATASET_PATH, "Dataset CSV")
file_must_exist(MODEL_PATH, "Model SVM PKL")


# =========================
# LOAD DATASET
# =========================

df = load_dataset(DATASET_PATH)
df = normalize_columns(df)

REVIEW_COL = get_column_name(["review_text", "review", "clean_review"], df.columns)
LABEL_COL = get_column_name(["sentiment", "label"], df.columns)
GENRE_COL = get_column_name(["genre"], df.columns)
TITLE_COL = get_column_name(["judul_buku", "title", "book_title"], df.columns)
CLEAN_COL = get_column_name(["clean_review", "clean_no_stem"], df.columns)

if REVIEW_COL is None:
    raise ValueError("Kolom review tidak ditemukan. Pastikan ada kolom 'review' atau 'review_text'.")

if LABEL_COL is None:
    raise ValueError("Kolom label tidak ditemukan. Pastikan ada kolom 'label' atau 'sentiment'.")

if CLEAN_COL is None:
    df["clean_review"] = df[REVIEW_COL].apply(preprocess_text)
    CLEAN_COL = "clean_review"


# =========================
# LOAD MODEL DAN VECTORIZER
# =========================

model = joblib.load(MODEL_PATH)

# Optional:
# Kalau file model kamu sudah berbentuk Pipeline TF-IDF + SVM, vectorizer tidak wajib.
# Kalau model kamu hanya SVM, simpan tfidf_vectorizer.pkl di folder api/.
vectorizer = None
if os.path.exists(VECTORIZER_PATH):
    vectorizer = joblib.load(VECTORIZER_PATH)


def predict_sentiment(processed_text):
    """
    Mendukung 2 bentuk model:
    1. Pipeline lengkap TF-IDF + SVM: model.predict([text])
    2. Model SVM saja + tfidf_vectorizer.pkl: vectorizer.transform([text]) lalu model.predict(features)
    """
    try:
        return model.predict([processed_text])[0]
    except Exception as raw_model_error:
        if vectorizer is None:
            raise raw_model_error

        features = vectorizer.transform([processed_text])
        return model.predict(features)[0]


def get_confidence(processed_text):
    confidence_score = 0.0
    confidence_label = "Tidak tersedia"

    try:
        # Kalau model punya predict_proba
        try:
            proba_input = [processed_text]

            if vectorizer is not None:
                try:
                    model.predict([processed_text])
                except Exception:
                    proba_input = vectorizer.transform([processed_text])

            if hasattr(model, "predict_proba"):
                proba = model.predict_proba(proba_input)[0]
                confidence_score = float(max(proba))

                if confidence_score < 0.6:
                    confidence_label = "Kurang yakin"
                elif confidence_score < 0.8:
                    confidence_label = "Cukup yakin"
                else:
                    confidence_label = "Sangat yakin"

                return confidence_score, confidence_label
        except Exception:
            pass

        # LinearSVC biasanya tidak punya predict_proba, jadi pakai decision_function
        if hasattr(model, "decision_function"):
            decision_input = [processed_text]

            if vectorizer is not None:
                try:
                    model.predict([processed_text])
                except Exception:
                    decision_input = vectorizer.transform([processed_text])

            raw_score = model.decision_function(decision_input)

            if hasattr(raw_score, "__len__"):
                raw_score = raw_score[0]

            if hasattr(raw_score, "__len__"):
                raw_score = max(raw_score)

            confidence_score = float(abs(raw_score))

            if confidence_score < 0.3:
                confidence_label = "Kurang yakin"
            elif confidence_score < 0.8:
                confidence_label = "Cukup yakin"
            else:
                confidence_label = "Sangat yakin"

    except Exception:
        confidence_score = 0.0
        confidence_label = "Tidak tersedia"

    return confidence_score, confidence_label


# =========================
# LOAD METRICS
# =========================

if os.path.exists(METRICS_PATH):
    metrics_data = joblib.load(METRICS_PATH)
    metrics_data = make_json_safe(metrics_data)
else:
    label_series = df[LABEL_COL].astype(str).str.lower()

    metrics_data = {
        "accuracy": 0,
        "precision_positive": 0,
        "precision_negative": 0,
        "recall_positive": 0,
        "recall_negative": 0,
        "f1_positive": 0,
        "f1_negative": 0,
        "f1_macro": 0,
        "confusion_matrix": [[0, 0], [0, 0]],
        "labels": ["negatif", "positif"],
        "total_samples": int(len(df)),
        "positive_samples": int((label_series == "positif").sum()),
        "negative_samples": int((label_series == "negatif").sum())
    }


# =========================
# STARTUP DEBUG
# =========================

print("=" * 60, flush=True)
print("Backend starting...", flush=True)
print("sklearn version       :", sklearn.__version__, flush=True)
print("BASE_DIR              :", BASE_DIR, flush=True)
print("DATASET_PATH exists   :", os.path.exists(DATASET_PATH), DATASET_PATH, flush=True)
print("MODEL_PATH exists     :", os.path.exists(MODEL_PATH), MODEL_PATH, flush=True)
print("VECTORIZER_PATH exists:", os.path.exists(VECTORIZER_PATH), VECTORIZER_PATH, flush=True)
print("METRICS_PATH exists   :", os.path.exists(METRICS_PATH), METRICS_PATH, flush=True)
print("Dataset shape         :", df.shape, flush=True)
print("Dataset columns       :", list(df.columns), flush=True)
print("REVIEW_COL            :", REVIEW_COL, flush=True)
print("LABEL_COL             :", LABEL_COL, flush=True)
print("GENRE_COL             :", GENRE_COL, flush=True)
print("TITLE_COL             :", TITLE_COL, flush=True)
print("CLEAN_COL             :", CLEAN_COL, flush=True)
print("Model type            :", type(model).__name__, flush=True)
print("Vectorizer loaded     :", vectorizer is not None, flush=True)
print("=" * 60, flush=True)


# =========================
# ROUTES
# =========================

@app.route("/")
def home():
    return jsonify({
        "message": "Backend aktif",
        "sklearn_version": sklearn.__version__,
        "dataset_rows": int(len(df)),
        "model_loaded": True,
        "vectorizer_loaded": vectorizer is not None,
        "metrics_loaded": bool(os.path.exists(METRICS_PATH))
    })


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "message": "API aktif"
    })


@app.route("/api/stats", methods=["GET"])
def stats():
    try:
        label_series = df[LABEL_COL].astype(str).str.lower()

        total = int(len(df))
        positive = int((label_series == "positif").sum())
        negative = int((label_series == "negatif").sum())

        genres = {}

        if GENRE_COL:
            genres = (
                df[GENRE_COL]
                .fillna("Unknown")
                .astype(str)
                .replace("", "Unknown")
                .value_counts()
                .to_dict()
            )

        return jsonify(make_json_safe({
            "total": total,
            "positive": positive,
            "negative": negative,
            "genres": genres
        }))

    except Exception as e:
        return jsonify({
            "error": f"Gagal mengambil stats: {str(e)}"
        }), 500


@app.route("/api/reviews", methods=["GET"])
def reviews():
    try:
        search = request.args.get("search", "").lower().strip()
        genre = request.args.get("genre", "").strip()

        filtered_df = df.copy()

        if search:
            review_part = filtered_df[REVIEW_COL].astype(str).str.lower().str.contains(
                search,
                na=False,
                regex=False
            )

            if TITLE_COL:
                title_part = filtered_df[TITLE_COL].astype(str).str.lower().str.contains(
                    search,
                    na=False,
                    regex=False
                )
                filtered_df = filtered_df[review_part | title_part]
            else:
                filtered_df = filtered_df[review_part]

        if genre and GENRE_COL:
            filtered_df = filtered_df[
                filtered_df[GENRE_COL].fillna("").astype(str) == genre
            ]

        result_df = filtered_df.copy()

        if "id" not in result_df.columns:
            result_df.insert(0, "id", range(1, len(result_df) + 1))

        if "review_text" not in result_df.columns:
            result_df["review_text"] = result_df[REVIEW_COL].astype(str)

        if "sentiment" not in result_df.columns:
            result_df["sentiment"] = result_df[LABEL_COL].astype(str)

        if "genre" not in result_df.columns:
            if GENRE_COL:
                result_df["genre"] = result_df[GENRE_COL].fillna("Unknown").astype(str)
            else:
                result_df["genre"] = "Unknown"

        if "judul_buku" not in result_df.columns:
            if TITLE_COL:
                result_df["judul_buku"] = result_df[TITLE_COL].fillna("Unknown").astype(str)
            else:
                result_df["judul_buku"] = "Unknown"

        result_df["genre"] = result_df["genre"].replace("", "Unknown").fillna("Unknown")
        result_df["judul_buku"] = result_df["judul_buku"].replace("", "Unknown").fillna("Unknown")
        result_df["review_text"] = result_df["review_text"].fillna("").astype(str)
        result_df["sentiment"] = result_df["sentiment"].fillna("").astype(str).str.lower()

        output_cols = ["id", "judul_buku", "review_text", "genre", "sentiment"]
        result = result_df[output_cols].to_dict(orient="records")

        return jsonify(make_json_safe(result))

    except Exception as e:
        return jsonify({
            "error": f"Gagal mengambil reviews: {str(e)}"
        }), 500


@app.route("/api/genres", methods=["GET"])
def genres():
    try:
        if not GENRE_COL:
            return jsonify([])

        genre_list = (
            df[GENRE_COL]
            .dropna()
            .astype(str)
            .replace("", "Unknown")
            .unique()
            .tolist()
        )

        genre_list = sorted(genre_list)

        return jsonify(make_json_safe(genre_list))

    except Exception as e:
        return jsonify({
            "error": f"Gagal mengambil genres: {str(e)}"
        }), 500


@app.route("/api/metrics", methods=["GET"])
def metrics():
    try:
        return jsonify(make_json_safe(metrics_data))

    except Exception as e:
        return jsonify({
            "error": f"Gagal mengambil metrics: {str(e)}"
        }), 500


@app.route("/api/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json(silent=True)

        if not data:
            return jsonify({
                "error": "Request body kosong"
            }), 400

        # support dua kemungkinan nama field dari frontend
        review_text = data.get("review_text") or data.get("review") or ""

        if not str(review_text).strip():
            return jsonify({
                "error": "Review text is required"
            }), 400

        processed = preprocess_text(review_text)

        prediction = predict_sentiment(processed)
        sentiment = str(prediction).lower()

        confidence_score, confidence_label = get_confidence(processed)

        return jsonify(make_json_safe({
            "sentiment": sentiment,
            "confidence": confidence_score,
            "confidence_label": confidence_label,
            "processed_text": processed,
            "original_text": review_text
        }))

    except Exception as e:
        return jsonify({
            "error": f"Gagal melakukan prediksi: {str(e)}"
        }), 500


# =========================
# RUN SERVER LOCAL
# =========================

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug_mode = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug_mode)