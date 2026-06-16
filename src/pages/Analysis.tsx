import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import {
  TrendingUp,
  Target,
  Award,
  Grid3x3,
  AlertCircle,
  RefreshCcw,
} from 'lucide-react';
import { ModelMetrics } from '../types';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const defaultMetrics: ModelMetrics = {
  accuracy: 0,
  precision_positive: 0,
  precision_negative: 0,
  recall_positive: 0,
  recall_negative: 0,
  f1_macro: 0,
  confusion_matrix: [
    [0, 0],
    [0, 0],
  ],
  total_samples: 0,
  positive_samples: 0,
  negative_samples: 0,
};

export default function Analysis() {
  const [metrics, setMetrics] = useState<ModelMetrics>(defaultMetrics);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${API_URL}/api/metrics`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Gagal mengambil metrics model.');
      }

      setMetrics({
        accuracy: Number(data.accuracy || 0),
        precision_positive: Number(data.precision_positive || 0),
        precision_negative: Number(data.precision_negative || 0),
        recall_positive: Number(data.recall_positive || 0),
        recall_negative: Number(data.recall_negative || 0),
        f1_positive: Number(data.f1_positive || 0),
        f1_negative: Number(data.f1_negative || 0),
        f1_macro: Number(data.f1_macro || 0),
        confusion_matrix: Array.isArray(data.confusion_matrix)
          ? data.confusion_matrix
          : [
              [0, 0],
              [0, 0],
            ],
        labels: data.labels || ['negatif', 'positif'],
        total_samples: Number(data.total_samples || 0),
        train_size: Number(data.train_size || 0),
        test_size: Number(data.test_size || 0),
        positive_samples: Number(data.positive_samples || 0),
        negative_samples: Number(data.negative_samples || 0),
        classification_report: data.classification_report,
      });
    } catch (err: any) {
      setError(err.message || 'Gagal terhubung ke backend Flask.');
    } finally {
      setLoading(false);
    }
  };

  const confusionMatrix = Array.isArray(metrics.confusion_matrix)
    ? metrics.confusion_matrix
    : [
        [0, 0],
        [0, 0],
      ];

  // Urutan dari sklearn:
  // labels = ["negatif", "positif"]
  // [[TN, FP],
  //  [FN, TP]]
  const trueNegative = confusionMatrix[0]?.[0] || 0;
  const falsePositive = confusionMatrix[0]?.[1] || 0;
  const falseNegative = confusionMatrix[1]?.[0] || 0;
  const truePositive = confusionMatrix[1]?.[1] || 0;

  const precisionData = {
    labels: ['Positif', 'Negatif'],
    datasets: [
      {
        label: 'Precision',
        data: [metrics.precision_positive, metrics.precision_negative],
        backgroundColor: ['rgba(34, 197, 94, 0.8)', 'rgba(239, 68, 68, 0.8)'],
        borderColor: ['rgba(34, 197, 94, 1)', 'rgba(239, 68, 68, 1)'],
        borderWidth: 2,
      },
    ],
  };

  const recallData = {
    labels: ['Positif', 'Negatif'],
    datasets: [
      {
        label: 'Recall',
        data: [metrics.recall_positive, metrics.recall_negative],
        backgroundColor: ['rgba(59, 130, 246, 0.8)', 'rgba(168, 85, 247, 0.8)'],
        borderColor: ['rgba(59, 130, 246, 1)', 'rgba(168, 85, 247, 1)'],
        borderWidth: 2,
      },
    ],
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-24 w-24 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Memuat hasil evaluasi model...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-8">
        <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-8">
          <div className="flex items-center gap-3 text-red-600 mb-4">
            <AlertCircle className="w-7 h-7" />
            <h1 className="text-2xl font-bold">Gagal Memuat Analisis</h1>
          </div>

          <p className="text-gray-700 mb-6">{error}</p>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-gray-700 mb-6">
            Pastikan backend Flask sudah berjalan dan file{' '}
            <span className="font-semibold">metrics.pkl</span> tersedia.
          </div>

          <button
            onClick={loadMetrics}
            className="bg-blue-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <RefreshCcw className="w-5 h-5" />
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Hasil Analisis Model
          </h1>
          <p className="text-gray-600">
            Evaluasi performa model SVM berdasarkan data uji.
          </p>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl shadow-xl p-8 mb-8 text-white">
          <div className="flex items-center space-x-3 mb-6">
            <Award className="w-10 h-10" />
            <div>
              <h2 className="text-2xl font-bold">Akurasi Model</h2>
              <p className="text-blue-100 text-sm">
                Persentase prediksi benar pada data uji
              </p>
            </div>
          </div>

          <div className="flex items-end space-x-2">
            <p className="text-6xl font-bold">
              {(metrics.accuracy * 100).toFixed(1)}%
            </p>
            <p className="text-blue-100 mb-2">accuracy</p>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-white bg-opacity-15 rounded-lg p-4">
              <p className="text-blue-100">Total Dataset</p>
              <p className="text-2xl font-bold">{metrics.total_samples}</p>
            </div>

            <div className="bg-white bg-opacity-15 rounded-lg p-4">
              <p className="text-blue-100">Data Train</p>
              <p className="text-2xl font-bold">{metrics.train_size || '-'}</p>
            </div>

            <div className="bg-white bg-opacity-15 rounded-lg p-4">
              <p className="text-blue-100">Data Test</p>
              <p className="text-2xl font-bold">{metrics.test_size || '-'}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-600">
            <p className="text-gray-600 text-sm font-medium">F1 Macro</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">
              {((metrics.f1_macro || 0) * 100).toFixed(1)}%
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-600">
            <p className="text-gray-600 text-sm font-medium">Data Positif</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {metrics.positive_samples}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-600">
            <p className="text-gray-600 text-sm font-medium">Data Negatif</p>
            <p className="text-3xl font-bold text-red-600 mt-2">
              {metrics.negative_samples}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="flex items-center space-x-3 mb-6">
              <Target className="w-8 h-8 text-green-600" />
              <h2 className="text-2xl font-bold text-gray-800">Precision</h2>
            </div>

            <div className="space-y-4 mb-6">
              <MetricBar
                label="Positif"
                value={metrics.precision_positive}
                colorClass="bg-green-600"
                textClass="text-green-600"
              />

              <MetricBar
                label="Negatif"
                value={metrics.precision_negative}
                colorClass="bg-red-600"
                textClass="text-red-600"
              />
            </div>

            <div className="h-64">
              <Bar
                data={precisionData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      max: 1,
                      ticks: {
                        callback: (value) => `${(Number(value) * 100).toFixed(0)}%`,
                      },
                    },
                  },
                }}
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="flex items-center space-x-3 mb-6">
              <TrendingUp className="w-8 h-8 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-800">Recall</h2>
            </div>

            <div className="space-y-4 mb-6">
              <MetricBar
                label="Positif"
                value={metrics.recall_positive}
                colorClass="bg-blue-600"
                textClass="text-blue-600"
              />

              <MetricBar
                label="Negatif"
                value={metrics.recall_negative}
                colorClass="bg-purple-600"
                textClass="text-purple-600"
              />
            </div>

            <div className="h-64">
              <Bar
                data={recallData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      max: 1,
                      ticks: {
                        callback: (value) => `${(Number(value) * 100).toFixed(0)}%`,
                      },
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow">
          <div className="flex items-center space-x-3 mb-6">
            <Grid3x3 className="w-8 h-8 text-gray-700" />
            <h2 className="text-2xl font-bold text-gray-800">Confusion Matrix</h2>
          </div>

          <div className="overflow-x-auto">
            <div className="inline-block min-w-[520px]">
              <div className="mb-4 text-center">
                <p className="text-sm text-gray-600 font-medium">Predicted Label</p>
              </div>

              <div className="flex">
                <div className="flex items-center mr-4">
                  <div className="transform -rotate-90 whitespace-nowrap">
                    <p className="text-sm text-gray-600 font-medium">Actual Label</p>
                  </div>
                </div>

                <div>
                  <div className="flex space-x-2 mb-2 justify-center ml-24">
                    <div className="w-36 text-center">
                      <p className="text-sm font-semibold text-red-700">Negatif</p>
                    </div>
                    <div className="w-36 text-center">
                      <p className="text-sm font-semibold text-green-700">Positif</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex space-x-2 items-center">
                      <div className="w-24 text-right">
                        <p className="text-sm font-semibold text-red-700">Negatif</p>
                      </div>

                      <MatrixCell
                        value={trueNegative}
                        title="True Negative"
                        className="bg-red-100 border-red-600 text-red-800"
                      />

                      <MatrixCell
                        value={falsePositive}
                        title="False Positive"
                        className="bg-yellow-50 border-yellow-400 text-yellow-700"
                      />
                    </div>

                    <div className="flex space-x-2 items-center">
                      <div className="w-24 text-right">
                        <p className="text-sm font-semibold text-green-700">Positif</p>
                      </div>

                      <MatrixCell
                        value={falseNegative}
                        title="False Negative"
                        className="bg-yellow-50 border-yellow-400 text-yellow-700"
                      />

                      <MatrixCell
                        value={truePositive}
                        title="True Positive"
                        className="bg-green-100 border-green-600 text-green-800"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-blue-50 rounded-lg p-5 border-l-4 border-blue-600">
              <h3 className="font-bold text-gray-800 mb-2">Interpretasi Metrics</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>• <strong>Accuracy:</strong> jumlah prediksi benar dibanding total data uji.</li>
                <li>• <strong>Precision:</strong> ketepatan model saat memprediksi suatu kelas.</li>
                <li>• <strong>Recall:</strong> kemampuan model menemukan data dari suatu kelas.</li>
                <li>• <strong>F1 Macro:</strong> rata-rata F1-score dari kelas positif dan negatif.</li>
              </ul>
            </div>

            <div className="bg-green-50 rounded-lg p-5 border-l-4 border-green-600">
              <h3 className="font-bold text-gray-800 mb-2">Ringkasan Performa</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>
                  • Model SVM memperoleh akurasi{' '}
                  <strong>{(metrics.accuracy * 100).toFixed(1)}%</strong>.
                </li>
                <li>
                  • F1 Macro model adalah{' '}
                  <strong>{((metrics.f1_macro || 0) * 100).toFixed(1)}%</strong>.
                </li>
                <li>
                  • Evaluasi ini digunakan untuk mengukur performa model sebelum diintegrasikan ke sistem prediksi.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

type MetricBarProps = {
  label: string;
  value: number;
  colorClass: string;
  textClass: string;
};

function MetricBar({ label, value, colorClass, textClass }: MetricBarProps) {
  const safeValue = Number(value || 0);

  return (
    <div>
      <div className="flex justify-between mb-2">
        <span className="text-gray-700 font-medium">{label}</span>
        <span className={`font-bold ${textClass}`}>
          {(safeValue * 100).toFixed(1)}%
        </span>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-3">
        <div
          className={`${colorClass} h-3 rounded-full transition-all`}
          style={{ width: `${Math.min(safeValue * 100, 100)}%` }}
        ></div>
      </div>
    </div>
  );
}

type MatrixCellProps = {
  value: number;
  title: string;
  className: string;
};

function MatrixCell({ value, title, className }: MatrixCellProps) {
  return (
    <div className={`border-2 rounded-lg p-6 w-36 text-center ${className}`}>
      <p className="text-3xl font-bold">{value}</p>
      <p className="text-xs text-gray-600 mt-1">{title}</p>
    </div>
  );
}