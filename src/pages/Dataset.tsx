import { useEffect, useState } from 'react';
import {
  Search,
  Filter,
  BookOpen,
  ThumbsUp,
  ThumbsDown,
  AlertCircle,
  RefreshCcw,
} from 'lucide-react';
import { Review } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Dataset() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [genres, setGenres] = useState<string[]>([]);

  useEffect(() => {
    loadReviews();
  }, []);

  useEffect(() => {
    filterReviews();
  }, [searchTerm, selectedGenre, reviews]);

  const loadReviews = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${API_URL}/api/reviews`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Gagal mengambil data review.');
      }

      if (!Array.isArray(data)) {
        throw new Error('Format data review tidak sesuai.');
      }

      const normalizedData: Review[] = data.map((item) => ({
        id: item.id,
        review_text: item.review_text || '',
        sentiment: String(item.sentiment || '').toLowerCase(),
        genre: item.genre || 'Unknown',
        judul_buku: item.judul_buku || 'Unknown',
      }));

      setReviews(normalizedData);

      const uniqueGenres = [
        ...new Set(
          normalizedData
            .map((review) => review.genre)
            .filter((genre): genre is string => Boolean(genre))
        ),
      ];

      setGenres(uniqueGenres.sort());
    } catch (err: any) {
      setError(err.message || 'Gagal terhubung ke backend Flask.');
    } finally {
      setLoading(false);
    }
  };

  const filterReviews = () => {
    let filtered = [...reviews];

    if (searchTerm.trim()) {
      const keyword = searchTerm.toLowerCase();

      filtered = filtered.filter(
        (review) =>
          review.review_text.toLowerCase().includes(keyword) ||
          (review.judul_buku || '').toLowerCase().includes(keyword)
      );
    }

    if (selectedGenre) {
      filtered = filtered.filter((review) => review.genre === selectedGenre);
    }

    setFilteredReviews(filtered);
  };

  const resetFilter = () => {
    setSearchTerm('');
    setSelectedGenre('');
  };

  const totalPositive = reviews.filter((review) => review.sentiment === 'positif').length;
  const totalNegative = reviews.filter((review) => review.sentiment === 'negatif').length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-20 w-20 sm:h-24 sm:w-24 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Memuat dataset...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 px-4 py-6 sm:px-6 lg:p-8 overflow-x-hidden">
        <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-5 sm:p-8">
          <div className="flex items-center gap-3 text-red-600 mb-4">
            <AlertCircle className="w-7 h-7 flex-shrink-0" />
            <h1 className="text-xl sm:text-2xl font-bold">Gagal Memuat Dataset</h1>
          </div>

          <p className="text-gray-700 mb-6">{error}</p>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-gray-700 mb-6 break-words">
            Pastikan backend Flask sudah berjalan dan URL API sudah benar.
          </div>

          <button
            onClick={loadReviews}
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 px-4 py-6 sm:px-6 lg:p-8 overflow-x-hidden">
      <div className="max-w-7xl mx-auto w-full">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2 leading-tight">
            Dataset Review Buku
          </h1>
          <p className="text-gray-600 leading-relaxed">
            Data review buku yang digunakan dalam proses analisis sentimen.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-5 sm:p-6 mb-6 hover:shadow-xl transition-shadow">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative min-w-0">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Cari review atau judul buku..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div className="relative w-full md:w-auto md:min-w-[250px]">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <select
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 appearance-none transition-colors bg-white"
              >
                <option value="">Semua Genre</option>
                {genres.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm text-gray-600">
            <p>
              Menampilkan{' '}
              <span className="font-bold text-blue-600">{filteredReviews.length}</span>{' '}
              dari <span className="font-bold">{reviews.length}</span> review
            </p>

            {(searchTerm || selectedGenre) && (
              <button
                onClick={resetFilter}
                className="text-blue-600 hover:text-blue-800 font-medium text-left sm:text-right"
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                <tr>
                  <th className="px-4 sm:px-6 py-4 text-left text-sm font-semibold">No</th>
                  <th className="px-4 sm:px-6 py-4 text-left text-sm font-semibold">Judul Buku</th>
                  <th className="px-4 sm:px-6 py-4 text-left text-sm font-semibold">Review</th>
                  <th className="px-4 sm:px-6 py-4 text-left text-sm font-semibold">Genre</th>
                  <th className="px-4 sm:px-6 py-4 text-center text-sm font-semibold">Sentimen</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {filteredReviews.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                      <p className="text-lg font-medium">Tidak ada data yang ditemukan</p>
                      <p className="text-sm mt-2">
                        Coba ubah kata pencarian atau filter genre.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredReviews.map((review, index) => {
                    const isPositive = review.sentiment === 'positif';

                    return (
                      <tr key={review.id} className="hover:bg-blue-50 transition-colors">
                        <td className="px-4 sm:px-6 py-4 text-gray-700 font-medium">
                          {index + 1}
                        </td>

                        <td className="px-4 sm:px-6 py-4 text-gray-800 max-w-xs">
                          <p className="line-clamp-2 font-medium">
                            {review.judul_buku || 'Unknown'}
                          </p>
                        </td>

                        <td className="px-4 sm:px-6 py-4 text-gray-800 max-w-md">
                          <p className="line-clamp-2">{review.review_text}</p>
                        </td>

                        <td className="px-4 sm:px-6 py-4">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                            {review.genre || 'Unknown'}
                          </span>
                        </td>

                        <td className="px-4 sm:px-6 py-4">
                          <div className="flex items-center justify-center">
                            {isPositive ? (
                              <div className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-full">
                                <ThumbsUp className="w-4 h-4" />
                                <span className="font-semibold">Positif</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-800 rounded-full">
                                <ThumbsDown className="w-4 h-4" />
                                <span className="font-semibold">Negatif</span>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 sm:mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <InfoCard
            title="Total Dataset"
            value={reviews.length}
            icon={<BookOpen className="w-10 h-10 mb-3 opacity-80" />}
            className="from-blue-600 to-blue-700"
          />

          <InfoCard
            title="Review Positif"
            value={totalPositive}
            icon={<ThumbsUp className="w-10 h-10 mb-3 opacity-80" />}
            className="from-green-600 to-green-700"
          />

          <InfoCard
            title="Review Negatif"
            value={totalNegative}
            icon={<ThumbsDown className="w-10 h-10 mb-3 opacity-80" />}
            className="from-red-600 to-red-700"
          />
        </div>
      </div>
    </div>
  );
}

type InfoCardProps = {
  title: string;
  value: number;
  icon: React.ReactNode;
  className: string;
};

function InfoCard({ title, value, icon, className }: InfoCardProps) {
  return (
    <div className={`bg-gradient-to-br ${className} text-white rounded-xl p-5 sm:p-6 shadow-lg`}>
      {icon}
      <p className="text-sm font-medium opacity-90">{title}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}