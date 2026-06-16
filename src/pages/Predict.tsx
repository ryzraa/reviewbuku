import { useState } from 'react';
import {
  Sparkles,
  ThumbsUp,
  ThumbsDown,
  Loader2,
  AlertCircle,
  FileText,
  Brain,
  RotateCcw,
} from 'lucide-react';

type PredictionResult = {
  sentiment: string;
  confidence: number;
  confidence_label: string;
  processed_text: string;
  original_text: string;
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Predict() {
  const [reviewText, setReviewText] = useState('');
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isPositive = result?.sentiment?.toLowerCase() === 'positif';

  const handlePredict = async () => {
    if (!reviewText.trim()) {
      setError('Mohon masukkan review terlebih dahulu.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch(`${API_URL}/api/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          review_text: reviewText,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Terjadi kesalahan saat melakukan prediksi.');
      }

      setResult({
        sentiment: data.sentiment || '-',
        confidence: Number(data.confidence || 0),
        confidence_label: data.confidence_label || 'Tidak tersedia',
        processed_text: data.processed_text || '-',
        original_text: data.original_text || reviewText,
      });
    } catch (err: any) {
      setError(err.message || 'Gagal terhubung ke server Flask.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setReviewText('');
    setResult(null);
    setError('');
  };

  const getConfidenceBadgeClass = (label: string) => {
    const lowerLabel = label.toLowerCase();

    if (lowerLabel.includes('sangat')) {
      return 'bg-green-100 text-green-700 border-green-300';
    }

    if (lowerLabel.includes('cukup')) {
      return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    }

    if (lowerLabel.includes('kurang')) {
      return 'bg-orange-100 text-orange-700 border-orange-300';
    }

    return 'bg-gray-100 text-gray-700 border-gray-300';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 px-4 py-6 sm:px-6 lg:p-8 overflow-x-hidden">
      <div className="max-w-4xl mx-auto w-full">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2 leading-tight">
            Prediksi Sentimen Review Buku
          </h1>
          <p className="text-gray-600 leading-relaxed">
            Masukkan review buku, lalu sistem akan melakukan preprocessing dan klasifikasi sentimen menggunakan model SVM.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-5 sm:p-8 hover:shadow-xl transition-shadow">
          <div className="mb-6">
            <label htmlFor="review" className="block text-lg font-semibold text-gray-800 mb-3">
              Review Buku
            </label>

            <textarea
              id="review"
              value={reviewText}
              onChange={(e) => {
                setReviewText(e.target.value);
                setError('');
              }}
              placeholder="Contoh: Bukunya seru banget, plot twist-nya tidak ketebak dan bikin penasaran."
              className="w-full h-40 px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 resize-none text-gray-800 transition-colors"
              disabled={loading}
            />

            {error && (
              <div className="mt-3 flex items-start gap-2 text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg p-3">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <button
            onClick={handlePredict}
            disabled={loading || !reviewText.trim()}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-5 sm:px-6 rounded-lg font-bold text-base sm:text-lg hover:from-blue-700 hover:to-blue-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" />
                <span>Menganalisis...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                <span>Analisis Sentimen</span>
              </>
            )}
          </button>
        </div>

        {result && (
          <div className="mt-6 sm:mt-8 bg-white rounded-xl shadow-lg p-5 sm:p-8 hover:shadow-xl transition-shadow">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6">
              Hasil Prediksi
            </h2>

            <div
              className={`p-5 sm:p-8 rounded-xl border-2 ${
                isPositive
                  ? 'bg-gradient-to-br from-green-50 to-green-100 border-green-500'
                  : 'bg-gradient-to-br from-red-50 to-red-100 border-red-500'
              }`}
            >
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6 text-center sm:text-left">
                {isPositive ? (
                  <ThumbsUp className="w-14 h-14 sm:w-16 sm:h-16 text-green-600 flex-shrink-0" />
                ) : (
                  <ThumbsDown className="w-14 h-14 sm:w-16 sm:h-16 text-red-600 flex-shrink-0" />
                )}

                <div>
                  <p className="text-gray-700 font-medium text-base sm:text-lg">
                    Sentimen Terdeteksi
                  </p>
                  <p
                    className={`text-3xl sm:text-4xl font-bold ${
                      isPositive ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {result.sentiment.toUpperCase()}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-5 shadow-md">
                  <div className="flex items-center gap-2 mb-3">
                    <Brain className="w-5 h-5 text-blue-600 flex-shrink-0" />
                    <p className="text-gray-800 font-semibold">Keyakinan Model</p>
                  </div>

                  <span
                    className={`inline-block px-4 py-2 rounded-full border font-semibold ${getConfidenceBadgeClass(
                      result.confidence_label
                    )}`}
                  >
                    {result.confidence_label}
                  </span>

                  <p className="text-sm text-gray-600 mt-3">
                    Skor SVM:{' '}
                    <span className="font-semibold">{result.confidence.toFixed(4)}</span>
                  </p>

                  <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                    Skor ini berasal dari decision function SVM, bukan probabilitas persentase.
                  </p>
                </div>

                <div className="bg-white rounded-lg p-5 shadow-md">
                  <div className="flex items-center gap-2 mb-3">
                    <FileText className="w-5 h-5 text-blue-600 flex-shrink-0" />
                    <p className="text-gray-800 font-semibold">Ringkasan Proses</p>
                  </div>

                  <p className="text-sm text-gray-600 leading-relaxed">
                    Review diproses melalui tahap cleaning, normalisasi slang, ekstraksi fitur TF-IDF, lalu diklasifikasikan menggunakan model SVM.
                  </p>
                </div>
              </div>

              <ResultTextCard title="Review Asli" text={result.original_text} />
              <ResultTextCard title="Hasil Preprocessing" text={result.processed_text} />

              <div className="mt-6 p-4 bg-white bg-opacity-70 rounded-lg">
                <p className="text-gray-700 text-sm leading-relaxed">
                  Model memprediksi review ini sebagai{' '}
                  <span
                    className={`font-bold ${
                      isPositive ? 'text-green-700' : 'text-red-700'
                    }`}
                  >
                    {result.sentiment}
                  </span>
                  . Hasil ini diperoleh dari model SVM berdasarkan pola kata pada dataset review buku yang telah dilatih sebelumnya.
                </p>
              </div>
            </div>

            <button
              onClick={resetForm}
              className="mt-6 w-full bg-gray-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              Uji Review Lain
            </button>
          </div>
        )}

        <div className="mt-6 sm:mt-8 bg-blue-50 rounded-xl p-5 sm:p-6 border-l-4 border-blue-600">
          <h3 className="font-bold text-gray-800 mb-2">Catatan Penggunaan</h3>
          <ul className="space-y-2 text-gray-700 text-sm leading-relaxed">
            <li>
              • Sistem menerima review dengan bahasa Indonesia, bahasa informal, atau campuran istilah review buku.
            </li>
            <li>
              • Hasil prediksi dipengaruhi oleh pola data yang digunakan saat training model.
            </li>
            <li>
              • Review yang terlalu pendek atau terlalu ambigu dapat menghasilkan tingkat keyakinan yang lebih rendah.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

type ResultTextCardProps = {
  title: string;
  text: string;
};

function ResultTextCard({ title, text }: ResultTextCardProps) {
  return (
    <div className="mt-4 sm:mt-6 bg-white rounded-lg p-5 shadow-md">
      <p className="text-gray-800 font-semibold mb-2">{title}</p>
      <p className="text-gray-700 text-sm leading-relaxed break-words">{text}</p>
    </div>
  );
}