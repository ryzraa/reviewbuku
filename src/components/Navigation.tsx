import { BarChart3, FileText, Database, TrendingUp } from 'lucide-react';

interface NavigationProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

export default function Navigation({ currentPage, onPageChange }: NavigationProps) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'predict', label: 'Prediksi', icon: TrendingUp },
    { id: 'dataset', label: 'Dataset', icon: Database },
    { id: 'analysis', label: 'Hasil Analisis', icon: FileText },
  ];

  return (
    <nav className="w-full bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-3 sm:py-0 sm:h-16">
          <div className="flex items-center gap-2 flex-shrink-0 min-w-0">
            <BarChart3 className="w-6 h-6 sm:w-8 sm:h-8 flex-shrink-0" />
            <h1 className="font-bold leading-tight text-base sm:text-lg md:text-xl truncate">
              <span className="sm:hidden">Sentimen Review Buku</span>
              <span className="hidden sm:inline">Analisis Sentimen Review Buku</span>
            </h1>
          </div>

          <div className="-mx-3 sm:mx-0 overflow-x-auto nav-scroll">
            <div className="flex min-w-max gap-1 px-3 sm:px-0 pb-1 sm:pb-0">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => onPageChange(item.id)}
                    className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg transition-all whitespace-nowrap text-sm sm:text-base ${
                      isActive
                        ? 'bg-white text-blue-800 shadow-md'
                        : 'text-white hover:bg-blue-700'
                    }`}
                  >
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}