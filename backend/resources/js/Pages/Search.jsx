import { useEffect, useState } from 'react';
import AppLayout from '../Layouts/AppLayout';

export default function Search({ query: initialQuery = '', category: initialCategory = '', results: initialResults = {} }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [results, setResults] = useState(initialResults);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');

  const doSearch = async (searchQuery, searchCategory, sort) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set('q', searchQuery);
      if (searchCategory) params.set('category', searchCategory);
      if (sort) params.set('sort', sort);

      const res = await fetch(`/api/search?${params}`);
      const data = await res.json();
      setResults(data);
    } catch {
      // fail silently
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    doSearch(query, category, sortBy);
  };

  useEffect(() => {
    if (!initialQuery && !initialCategory) {
      doSearch('', '', 'relevance');
    }
  }, []);

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Search Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Find Services & Providers</h1>
          <p className="text-slate-500">Discover professionals ready to help you.</p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-8">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search services, providers, or categories..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
              />
              <span className="absolute left-3 top-3.5 text-slate-400">🔍</span>
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition shadow-md"
            >
              Search
            </button>
          </div>
        </form>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          {results.categories?.length > 0 && (
            <>
              <span className="text-sm font-medium text-slate-600">Category:</span>
              <button
                onClick={() => { setCategory(''); doSearch(query, '', sortBy); }}
                className={`px-3 py-1 rounded-full text-sm transition ${
                  !category ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All
              </button>
              {results.categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => { setCategory(cat); doSearch(query, cat, sortBy); }}
                  className={`px-3 py-1 rounded-full text-sm transition ${
                    category === cat ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </>
          )}

          <div className="ml-auto flex items-center gap-2">
            <span className="text-sm text-slate-500">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); doSearch(query, category, e.target.value); }}
              className="text-sm border border-slate-200 rounded-lg px-2 py-1"
            >
              <option value="relevance">Relevance</option>
              <option value="rating">Top Rated</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {loading && (
          <div className="flex justify-center py-12">
            <div className="animate-spin h-8 w-8 border-3 border-blue-600 border-t-transparent rounded-full" />
          </div>
        )}

        {!loading && (
          <div className="space-y-8">
            {/* Providers */}
            {results.providers?.length > 0 && (
              <section>
                <h2 className="text-xl font-bold text-slate-800 mb-4">Providers</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {results.providers.map((provider) => (
                    <a
                      key={provider.id}
                      href={`/p/${provider.username}`}
                      className="block p-5 bg-white rounded-xl border border-slate-200 hover:shadow-lg hover:border-blue-200 transition"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        {provider.avatar_url ? (
                          <img src={provider.avatar_url} alt="" className="w-12 h-12 rounded-full object-cover" />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                            {provider.name?.charAt(0)}
                          </div>
                        )}
                        <div>
                          <h3 className="font-semibold text-slate-800">{provider.name}</h3>
                          <p className="text-sm text-slate-500 line-clamp-1">{provider.headline || 'Service Provider'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-slate-500">
                        <span>{provider.services_count} services</span>
                        {provider.average_rating && (
                          <span className="flex items-center gap-1 text-amber-500">
                            ⭐ {provider.average_rating} ({provider.review_count})
                          </span>
                        )}
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* Services */}
            {results.services?.length > 0 && (
              <section>
                <h2 className="text-xl font-bold text-slate-800 mb-4">Services</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {results.services.map((service) => (
                    <div key={service.id} className="p-5 bg-white rounded-xl border border-slate-200 hover:shadow-lg transition">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-slate-800">{service.name}</h3>
                        <span className="font-bold text-blue-600">${(service.price / 100).toFixed(2)}</span>
                      </div>
                      {service.description && (
                        <p className="text-sm text-slate-500 line-clamp-2 mb-3">{service.description}</p>
                      )}
                      <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
                        <span className="px-2 py-0.5 bg-slate-100 rounded-full">⏱ {service.duration} min</span>
                        {service.category && <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full">{service.category}</span>}
                        <span className="px-2 py-0.5 bg-slate-100 rounded-full">{service.location_type}</span>
                      </div>
                      {service.provider && (
                        <div className="flex items-center justify-between pt-3 border-t">
                          <a href={`/p/${service.provider.username}`} className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600">
                            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">
                              {service.provider.name?.charAt(0)}
                            </div>
                            {service.provider.name}
                          </a>
                          <a
                            href={`/book/${service.provider.username}`}
                            className="text-sm font-medium text-blue-600 hover:text-blue-800"
                          >
                            Book →
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* No results */}
            {!results.providers?.length && !results.services?.length && (
              <div className="text-center py-16">
                <p className="text-4xl mb-4">🔍</p>
                <h3 className="text-xl font-semibold text-slate-700 mb-2">No results found</h3>
                <p className="text-slate-500">Try adjusting your search or browse all providers.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
