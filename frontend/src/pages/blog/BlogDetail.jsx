import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import {
  ArrowLeft,
  Clock,
  Calendar,
  Share2,
  Check,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { BLOG_POSTS } from '../../data/siteContent';

function formatDate(raw, fallbackDate) {
  if (fallbackDate) return fallbackDate;
  if (!raw) return '';
  const d = new Date(raw);
  return isNaN(d)
    ? ''
    : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function parseBodyBlocks(body = '') {
  const chunks = String(body)
    .split(/\n\s*\n/)
    .map((c) => c.trim())
    .filter(Boolean);

  return chunks.map((chunk) => {
    if (chunk.startsWith('## ')) {
      return { type: 'h2', text: chunk.replace(/^##\s+/, '').trim() };
    }
    const lines = chunk.split('\n').map((l) => l.trim());
    if (lines.every((l) => l.startsWith('- ') || l.startsWith('• '))) {
      return {
        type: 'list',
        items: lines.map((l) => l.replace(/^[-•]\s+/, '').trim()),
      };
    }
    return { type: 'p', text: chunk };
  });
}

export default function BlogDetail() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get(`/content/blogs/${slug}`)
      .then((res) => {
        if (cancelled) return;
        const p = res.data.post;
        setPost({
          slug: p.slug,
          title: p.title,
          category: p.category,
          author: p.author,
          authorRole: p.author_role || 'Editor CarWashHub',
          date: formatDate(p.published_at || p.created_at),
          readTime: p.read_time || '4 menit baca',
          image: p.image_url || '',
          excerpt: p.excerpt || '',
          blocks: parseBodyBlocks(p.body || ''),
        });
        setRelated(
          (res.data.related || []).map((r) => ({
            slug: r.slug,
            title: r.title,
            category: r.category,
            image: r.image_url || '',
          }))
        );
      })
      .catch(() => {
        if (cancelled) return;
        const fallback = BLOG_POSTS.find((p) => p.slug === slug);
        if (fallback) {
          setPost({ ...fallback, blocks: fallback.content });
          setRelated(BLOG_POSTS.filter((p) => p.slug !== slug).slice(0, 3));
        } else {
          setPost(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return <div className="text-center py-24 text-sm text-[#5c656e]">Memuat artikel...</div>;
  }

  if (!post) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-20 text-center">
        <h1 className="font-heading text-2xl font-semibold text-[#111315] mb-2">
          Artikel tidak ditemukan
        </h1>
        <p className="text-sm text-[#5c656e] mb-6">
          Artikel yang Anda cari mungkin sudah dihapus atau tautannya keliru.
        </p>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0e6b77] text-white rounded-xl text-sm font-semibold hover:bg-[#0a545e]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Kembali ke Blog
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f5f1] pb-16">
      <article className="max-w-3xl mx-auto px-5 sm:px-8 pt-8">
        <div className="flex items-center gap-2 text-xs text-[#5c656e] mb-5">
          <Link to="/" className="hover:text-[#0e6b77]">
            Beranda
          </Link>
          <span>/</span>
          <Link to="/blog" className="hover:text-[#0e6b77]">
            Blog
          </Link>
          <span>/</span>
          <span className="text-[#111315] font-medium truncate">{post.category}</span>
        </div>

        <span className="inline-block px-3 py-1 rounded-full bg-[#e6f3f4] text-[#08434b] text-xs font-semibold mb-3">
          {post.category}
        </span>
        <h1 className="font-heading text-2xl sm:text-4xl font-semibold text-[#111315] leading-tight mb-5">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-[#e3dfd6] mb-6">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-[#111315] text-white font-semibold text-xs flex items-center justify-center">
              {(post.author || 'C').charAt(0)}
            </span>
            <div className="text-xs">
              <p className="font-semibold text-[#111315]">{post.author}</p>
              <p className="text-[#5c656e]">{post.authorRole}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-[#5c656e]">
            {post.date && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" /> {post.date}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" /> {post.readTime}
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-lg border border-[#e3dfd6] bg-white hover:bg-[#eceae3] text-[#111315] font-medium transition"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#0e6b77]" aria-hidden="true" />
                  <span className="text-[#08434b]">Tersalin</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Bagikan</span>
                </>
              )}
            </button>
          </div>
        </div>

        {post.image && (
          <div className="rounded-2xl overflow-hidden mb-8 bg-[#eceae3] aspect-[16/9] border border-[#e3dfd6]">
            <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#e3dfd6] p-6 sm:p-9 space-y-5">
          {post.excerpt && (
            <p className="text-base font-medium text-[#111315] leading-relaxed border-l-4 border-[#0e6b77] pl-4">
              {post.excerpt}
            </p>
          )}

          {(post.blocks || []).map((block, idx) => {
            if (block.type === 'h2') {
              return (
                <h2 key={idx} className="font-heading text-xl font-semibold text-[#111315] pt-2">
                  {block.text}
                </h2>
              );
            }
            if (block.type === 'tip' || block.type === 'list') {
              return (
                <div
                  key={idx}
                  className="bg-[#f6f5f1] border border-[#e3dfd6] rounded-xl p-5 my-3"
                >
                  {block.title && (
                    <p className="font-heading font-semibold text-[#111315] text-sm mb-2.5">
                      {block.title}
                    </p>
                  )}
                  <ul className="space-y-2">
                    {block.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-[#3f464d]">
                        <CheckCircle2
                          className="w-4 h-4 text-[#0e6b77] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            }
            return (
              <p key={idx} className="text-sm sm:text-base text-[#3f464d] leading-relaxed">
                {block.text}
              </p>
            );
          })}

          <div className="mt-8 rounded-xl bg-[#111315] text-white p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-heading font-semibold text-base">
                Siap merawat kendaraan Anda tanpa antre?
              </h3>
              <p className="text-xs text-[#a7b2bc] mt-1">
                Pesan Home Service atau Eco Waterless dari mitra terverifikasi terdekat.
              </p>
            </div>
            <Link
              to="/"
              className="btn-press px-4 py-2.5 rounded-lg bg-[#0e6b77] hover:bg-[#13818f] text-white font-semibold text-xs inline-flex items-center gap-1.5"
            >
              <span>Cari Toko</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-6">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3f464d] hover:text-[#0e6b77]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Kembali ke Semua Artikel
          </Link>
        </div>
      </article>

      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-14">
          <h2 className="font-heading text-xl font-semibold text-[#111315] mb-5">Artikel Lainnya</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((item) => (
              <Link
                key={item.slug}
                to={`/blog/${item.slug}`}
                className="card-lift group bg-white rounded-2xl border border-[#e3dfd6] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] overflow-hidden bg-[#eceae3]">
                    <img
                      src={
                        item.image ||
                        'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=800&q=80'
                      }
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4">
                    <span className="text-[11px] font-semibold text-[#0e6b77]">
                      {item.category}
                    </span>
                    <h3 className="font-heading font-semibold text-sm text-[#111315] group-hover:text-[#0e6b77] transition line-clamp-2 mt-1">
                      {item.title}
                    </h3>
                  </div>
                </div>
                <div className="px-4 pb-4 text-xs font-semibold text-[#0e6b77] inline-flex items-center gap-1">
                  Baca <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
