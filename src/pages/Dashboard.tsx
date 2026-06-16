import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  BookOpen,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  RefreshCcw,
} from 'lucide-react';
import { Stats } from '../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    total: 0,
    positive: 0,
    negative: 0,
    genres: {},
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${API_URL}/api/stats`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Gagal mengambil data statistik.');
      }

      setStats({
        total: Number(data.total || 0),
        positive: Number(data.positive || 0),
        negative: Number(data.negative || 0),
        genres: data.genres || {},
      });
    } catch (err: any) {
      setError(err.message || 'Gagal terhubung ke backend Flask.');
    } finally {
      setLoading(false);
    }
  };

  const positivePercentage =
    stats.total > 0 ? ((stats.positive / stats.total) * 100).toFixed(1) : '0';

  const negativePercentage =
    stats.total > 0 ? ((stats.negative / stats.total) * 100).toFixed(1) : '0';

  const sortedGenres = Object.entries(stats.genres).sort((a, b) => b[1] - a[1]);

  const topGenre = sortedGenres[0];

  const sentimentData = {
    labels: ['Positif', 'Negatif'],
    datasets: [
      {
        label: 'Jumlah Review',
        data: [stats.positive, stats.negative],
        backgroundColor: ['rgba(34, 197, 94, 0.8)', 'rgba(239, 68, 68, 0.8)'],
        borderColor: ['rgba(34, 197, 94, 1)', 'rgba(239, 68, 68, 1)'],
        borderWidth: 2,
      },
    ],
  };

  const genreData = {
    labels: Object.keys(stats.genres),
    datasets: [
      {
        label: 'Jumlah Review per Genre',
        data: Object.values(stats.genres),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(168, 85, 247, 0.8)',
          'rgba(236, 72, 153, 0.8)',
          'rgba(249, 115, 22, 0.8)',
          'rgba(234, 179, 8, 0.8)',
          'rgba(20, 184, 166, 0.8)',
        ],
        borderWidth: 1,
      },
    ],
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-24 w-24 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Memuat data dashboard...</p>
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
            <h1 className="text-2xl font-bold">Gagal Memuat Dashboard</h1>
          </div>

          <p className="text-gray-700 mb-6">{error}</p>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-gray-700 mb-6">
            Pastikan backend Flask sudah berjalan di <span className="font-semibold">http://localhost:5000</span>.
          </div>

          <button
            onClick={loadStats}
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
            Dashboard Analisis Sentimen
          </h1>
          <p className="text-gray-600">
            Visualisasi distribusi dataset review buku berdasarkan label sentimen dan genre.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-600 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Review</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">
                  {stats.total}
                </p>
              </div>
              <BookOpen className="w-12 h-12 text-blue-600 opacity-80" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-600 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Review Positif</p>
                <p className="text-3xl font-bold text-green-600 mt-2">
                  {stats.positive}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {positivePercentage}%
                </p>
              </div>
              <TrendingUp className="w-12 h-12 text-green-600 opacity-80" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-600 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Review Negatif</p>
                <p className="text-3xl font-bold text-red-600 mt-2">
                  {stats.negative}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {negativePercentage}%
                </p>
              </div>
              <TrendingDown className="w-12 h-12 text-red-600 opacity-80" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Distribusi Sentimen
            </h2>

            <div className="h-80 flex items-center justify-center">
              <Bar
                data={sentimentData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      display: false,
                    },
                    tooltip: {
                      callbacks: {
                        label: function (context) {
                          return `Jumlah review: ${context.raw}`;
                        },
                      },
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: {
                        precision: 0,
                      },
                    },
                  },
                }}
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Distribusi Genre
            </h2>

            <div className="h-80 flex items-center justify-center">
              {Object.keys(stats.genres).length > 0 ? (
                <Doughnut
                  data={genreData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                      },
                      tooltip: {
                        callbacks: {
                          label: function (context) {
                            return `${context.label}: ${context.raw} review`;
                          },
                        },
                      },
                    },
                  }}
                />
              ) : (
                <p className="text-gray-500">Tidak ada data genre.</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Ringkasan Dataset
          </h2>

          <div className="space-y-3">
            <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg">
              <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
              <p className="text-gray-700">
                Dataset berisi{' '}
                <span className="font-bold text-blue-600">{stats.total} review</span>{' '}
                buku yang digunakan untuk analisis sentimen menggunakan model SVM.
              </p>
            </div>

            <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg">
              <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
              <p className="text-gray-700">
                Review positif berjumlah{' '}
                <span className="font-bold text-green-600">{stats.positive}</span>{' '}
                atau sekitar{' '}
                <span className="font-bold text-green-600">{positivePercentage}%</span>{' '}
                dari total dataset.
              </p>
            </div>

            <div className="flex items-start space-x-3 p-4 bg-red-50 rounded-lg">
              <div className="w-2 h-2 bg-red-600 rounded-full mt-2"></div>
              <p className="text-gray-700">
                Review negatif berjumlah{' '}
                <span className="font-bold text-red-600">{stats.negative}</span>{' '}
                atau sekitar{' '}
                <span className="font-bold text-red-600">{negativePercentage}%</span>{' '}
                dari total dataset.
              </p>
            </div>

            {topGenre && (
              <div className="flex items-start space-x-3 p-4 bg-purple-50 rounded-lg">
                <div className="w-2 h-2 bg-purple-600 rounded-full mt-2"></div>
                <p className="text-gray-700">
                  Genre dengan jumlah review terbanyak adalah{' '}
                  <span className="font-bold text-purple-600">{topGenre[0]}</span>{' '}
                  dengan{' '}
                  <span className="font-bold">{topGenre[1]} review</span>.
                </p>
              </div>
            )}

            <div className="flex items-start space-x-3 p-4 bg-yellow-50 rounded-lg">
              <div className="w-2 h-2 bg-yellow-600 rounded-full mt-2"></div>
              <p className="text-gray-700">
                Distribusi ini digunakan sebagai gambaran awal dataset, bukan sebagai penilaian mutlak terhadap kualitas buku.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}