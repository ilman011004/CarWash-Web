import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Search, Clock, User, ArrowRight } from 'lucide-react';
import { BLOG_POSTS, BLOG_CATEGORIES } from '../../data/siteContent';

function formatBlogDate(post) {
  if (post.date) return post.date;
  const raw = post.published_at || post.created_at;
  if (!raw) return '';
  const d = new Date(raw);
  return isNaN(d)
    ? ''
    : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function normalizePost(p) {
  return {
    slug: p.slug,
    title: p.title,
    category: p.category || 'Perawatan Mobil',
    author: p.author || 'Tim CarWashHub',
    authorRole: p.author_role || p.authorRole || 'Editor CarWashHub',
    date: formatBlogDate(p),
    readTime: p.read_time || p.readTime || '4 menit baca',
    image: p.image_url || p.image || '',
    excerpt: p.excerpt || '',
    featured: Boolean(p.is_featured ?? p.featured),
  };
}

export default function BlogList() {
  const [posts, setPosts] = useState(BLOG_POSTS.map(normalizePost));
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let cancelled = false;
    api
      .get('/content/blogs')
      .then((res) => {
        if (cancelled) return;
        const rows = (res.data.posts || []).map(normalizePost);
        if (rows.length > 0) setPosts(rows);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = Array.from(
    new Set(['Semua', ...BLOG_CATEGORIES.filter((c) => c !== 'Semua'), ...posts.map((p) => p.category)])
  );

  const featuredPost = posts.find((p) => p.featured) || posts[0];

  const q = search.trim().toLowerCase();
  const filteredPosts = posts.filter((post) => {
    const matchCategory = activeCategory === 'Semua' || post.category === activeCategory;
    const matchQuery =
      !q ||
      post.title.toLowerCase().includes(q) ||
      post.excerpt.toLowerCase().includes(q) ||
      post.category.toLowerCase().includes(q);
    return matchCategory && matchQuery;
  });

  return (
    <div className="min-h-screen bg-[#f6f5f1] pb-16">
      {/* Header Blog Editorial Masthead */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-4">
        <div className="rounded-[28px] bg-[#111315] bg-grid-dark text-white px-6 sm:px-10 lg:px-14 py-10 lg:py-12 border border-black/15">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl hero-enter">
              <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8ae1ec] mb-4">
                Jurnal &amp; Panduan Perawatan
              </p>
              <h1 className="font-heading text-3xl sm:text-5xl font-bold text-white leading-[1.06] tracking-[-0.03em]">
                Tips merawat mobil &amp; motor harian.
              </h1>
              <p className="text-sm sm:text-base text-[#a7b2bc] mt-3 leading-relaxed">
                Artikel praktis seputar perawatan cat, teknologi waterless, musim hujan, dan SOP cuci
                kendaraan dari tim CarWashHub.
              </p>
            </div>

            <div className="relative w-full md:w-80 hero-enter-delay">
              <Search
                className="w-4 h-4 text-[#9aa5b1] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari judul atau topik..."
                aria-label="Cari artikel blog"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-[#8fa0ad] focus:bg-white/15 focus:border-[#56c2cf] focus:outline-none transition"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-8 space-y-8">
        {/* Filter Kategori */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
              className={`min-h-[38px] px-4 rounded-full text-xs font-semibold transition ${
                activeCategory === cat
                  ? 'bg-[#111315] text-white'
                  : 'bg-white border border-[#e3dfd6] text-[#3f464d] hover:bg-[#eceae3]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Artikel Pilihan */}
        {activeCategory === 'Semua' && !q && featuredPost && (
          <Link
            to={`/blog/${featuredPost.slug}`}
            className="card-lift group block bg-white rounded-2xl border border-[#e3dfd6] hover:border-[#cfc9bc] hover:shadow-md overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto relative overflow-hidden bg-[#eceae3]">
                <img
                  src={
                    featuredPost.image ||
                    'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&w=1000&q=80'
                  }
                  alt={featuredPost.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 text-xs mb-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#e6f3f4] text-[#08434b] font-semibold">
                      {featuredPost.category}
                    </span>
                    <span className="text-[#5c656e] inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" /> {featuredPost.readTime}
                    </span>
                    {featuredPost.date && (
                      <span className="text-[#5c656e]">· {featuredPost.date}</span>
                    )}
                  </div>
                  <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#111315] group-hover:text-[#0e6b77] transition leading-snug mb-3">
                    {featuredPost.title}
                  </h2>
                  <p className="text-sm text-[#3f464d] leading-relaxed line-clamp-3">
                    {featuredPost.excerpt}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-5 mt-6 border-t border-[#e3dfd6] text-xs">
                  <span className="font-semibold text-[#111315]">{featuredPost.author}</span>
                  <span className="font-semibold text-[#0e6b77] inline-flex items-center gap-1">
                    <span>Baca artikel</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>
          </Link>
        )}

        {/* Grid Artikel */}
        {loading && posts.length === 0 ? (
          <div className="text-center py-16 text-sm text-[#5c656e]">Memuat artikel...</div>
        ) : filteredPosts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#e3dfd6] p-12 text-center text-sm text-[#5c656e]">
            Tidak ditemukan artikel yang sesuai.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post) => (
              <Link
                key={post.slug}
                to={`/blog/${post.slug}`}
                className="card-lift group bg-white rounded-2xl border border-[#e3dfd6] hover:border-[#cfc9bc] hover:shadow-md overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] bg-[#eceae3] overflow-hidden">
                    <img
                      src={
                        post.image ||
                        'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=900&q=80'
                      }
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs text-[#5c656e] mb-2">
                      <span className="font-semibold text-[#0e6b77]">{post.category}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" aria-hidden="true" /> {post.readTime}
                      </span>
                    </div>
                    <h3 className="font-heading font-semibold text-base text-[#111315] group-hover:text-[#0e6b77] transition line-clamp-2 mb-2">
                      {post.title}
                    </h3>
                    <p className="text-xs text-[#5c656e] line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-4 pt-3 border-t border-[#e3dfd6] flex items-center justify-between text-xs">
                  <span className="text-[#5c656e] inline-flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" aria-hidden="true" />
                    {post.author}
                  </span>
                  <span className="font-semibold text-[#0e6b77] inline-flex items-center gap-1">
                    Baca <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
