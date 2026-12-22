import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ImagePlus,
  Lock,
  LogOut,
  PlusCircle,
  Trash2,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig.js';

const STORAGE_TOKEN = 'dainik_aayam_admin_token';
const STORAGE_ADMIN_ID = 'dainik_aayam_admin_id';
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

const EMPTY_FORM = {
  title: '',
  summary: '',
  language: 'en',
  tag: 'India',
  readTime: '4 min read',
  body: '',
  highlights: '',
  sourcesText: '',
  imageCredit: '',
};

function parseSources(text = '') {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [labelPart, urlPart] = line.split('|').map((s) => (s || '').trim());
      if (urlPart && /^https?:\/\//i.test(urlPart)) {
        return { label: labelPart || urlPart, url: urlPart };
      }
      if (/^https?:\/\//i.test(labelPart)) {
        return { label: labelPart, url: labelPart };
      }
      return null;
    })
    .filter(Boolean);
}

export default function AdminStudio({ onBack }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(STORAGE_TOKEN) || '');
  const [adminId, setAdminId] = useState(() => sessionStorage.getItem(STORAGE_ADMIN_ID) || '');
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('write');
  const [articles, setArticles] = useState([]);
  const [loadingArticles, setLoadingArticles] = useState(false);

  const [form, setForm] = useState(EMPTY_FORM);
  const [imageData, setImageData] = useState(null); // { name, base64, previewUrl }
  const [publishing, setPublishing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const logout = useCallback(() => {
    sessionStorage.removeItem(STORAGE_TOKEN);
    sessionStorage.removeItem(STORAGE_ADMIN_ID);
    setToken('');
    setAdminId('');
    setArticles([]);
  }, []);

  const loadArticles = useCallback(
    async (activeToken) => {
      setLoadingArticles(true);
      try {
        const res = await fetch('/api/admin/articles', {
          headers: { Authorization: `Bearer ${activeToken}` },
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) {
          logout();
          setStatusMsg({ type: 'error', text: 'Session expired. Please log in again.' });
          return;
        }
        if (!res.ok) {
          setStatusMsg({ type: 'error', text: data.error || 'Could not load articles.' });
          return;
        }
        setArticles(Array.isArray(data.articles) ? data.articles : []);
      } catch {
        setStatusMsg({ type: 'error', text: 'Network error while loading articles.' });
      } finally {
        setLoadingArticles(false);
      }
    },
    [logout]
  );

  useEffect(() => {
    if (token) {
      loadArticles(token);
    }
  }, [token, loadArticles]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });
    setLoginLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: loginId.trim(), password: loginPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatusMsg({ type: 'error', text: data.error || 'Login failed.' });
        return;
      }
      sessionStorage.setItem(STORAGE_TOKEN, data.token);
      sessionStorage.setItem(STORAGE_ADMIN_ID, data.adminId || loginId.trim());
      setToken(data.token);
      setAdminId(data.adminId || loginId.trim());
      setLoginPassword('');
      if (!data.githubReady) {
        setStatusMsg({
          type: 'error',
          text: 'Logged in, but GITHUB_TOKEN is missing in Cloudflare Worker secrets.',
        });
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Could not reach admin server.' });
    } finally {
      setLoginLoading(false);
    }
  };

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStatusMsg({ type: 'error', text: 'Please select an image file (JPG, PNG, WebP).' });
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setStatusMsg({ type: 'error', text: 'Image must be under 2 MB for fast loading.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      setImageData({ name: file.name, base64: result, previewUrl: result });
      setStatusMsg({ type: '', text: '' });
    };
    reader.readAsDataURL(file);
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });
    if (!form.title.trim() || !form.summary.trim() || !form.body.trim()) {
      setStatusMsg({ type: 'error', text: 'Please enter Title, Summary, and Article Body.' });
      return;
    }

    setPublishing(true);
    try {
      const res = await fetch('/api/admin/articles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: form.title.trim(),
          summary: form.summary.trim(),
          language: form.language,
          tag: form.tag.trim() || 'India',
          readTime: form.readTime.trim() || '4 min read',
          body: form.body,
          highlights: form.highlights,
          sources: parseSources(form.sourcesText),
          imageName: imageData?.name || '',
          imageBase64: imageData?.base64 || '',
          imageCredit: form.imageCredit.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        logout();
        setStatusMsg({ type: 'error', text: 'Session expired. Please log in again.' });
        return;
      }
      if (!res.ok) {
        setStatusMsg({ type: 'error', text: data.error || 'Publish failed.' });
        return;
      }
      setForm(EMPTY_FORM);
      setImageData(null);
      if (Array.isArray(data.articles)) setArticles(data.articles);
      setStatusMsg({
        type: 'success',
        text: data.message || 'Published! Live on dainikaayam.com in ~1 minute.',
      });
    } catch {
      setStatusMsg({ type: 'error', text: 'Network error while publishing.' });
    } finally {
      setPublishing(false);
    }
  };

  const handleDelete = async (article) => {
    const ok = window.confirm(`Delete "${article.title}" permanently?`);
    if (!ok) return;

    setDeletingId(article.id);
    setStatusMsg({ type: '', text: '' });
    try {
      const res = await fetch(`/api/admin/articles/${encodeURIComponent(article.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        logout();
        return;
      }
      if (!res.ok) {
        setStatusMsg({ type: 'error', text: data.error || 'Delete failed.' });
        return;
      }
      if (Array.isArray(data.articles)) setArticles(data.articles);
      setStatusMsg({
        type: 'success',
        text: data.message || 'Article deleted. Site updates in ~1 minute.',
      });
    } catch {
      setStatusMsg({ type: 'error', text: 'Network error while deleting.' });
    } finally {
      setDeletingId(null);
    }
  };

  if (!token) {
    return (
      <div className="admin-shell">
        <div className="admin-login-card">
          <div className="admin-brand">
            <Lock size={18} />
            <span>{SITE_CONFIG.name} Admin</span>
          </div>
          <p className="admin-sub">
            Private publisher login for {SITE_CONFIG.domain}.
          </p>

          {statusMsg.text && (
            <div className={`admin-status ${statusMsg.type}`}>{statusMsg.text}</div>
          )}

          <form className="admin-form" onSubmit={handleLogin}>
            <label className="admin-label">
              Admin ID
              <input
                type="text"
                className="admin-input"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                autoComplete="username"
                required
              />
            </label>

            <label className="admin-label">
              Password
              <input
                type="password"
                className="admin-input"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </label>

            <button type="submit" className="admin-primary-btn" disabled={loginLoading}>
              {loginLoading ? 'Signing in...' : 'Log In'}
            </button>
          </form>

          <button type="button" className="admin-link-btn" onClick={onBack}>
            <ArrowLeft size={14} /> Back to {SITE_CONFIG.domain}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <div className="admin-container">
        <header className="admin-header">
          <div>
            <h1 className="admin-title">{SITE_CONFIG.name} — Admin Studio</h1>
            <p className="admin-sub">Signed in as <strong>{adminId}</strong></p>
          </div>
          <div className="admin-header-actions">
            <button type="button" className="icon-btn" onClick={onBack}>
              <ArrowLeft size={15} /> View Site
            </button>
            <button type="button" className="icon-btn" onClick={logout}>
              <LogOut size={15} /> Logout
            </button>
          </div>
        </header>

        <div className="admin-tabs">
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'write' ? 'active' : ''}`}
            onClick={() => setActiveTab('write')}
          >
            <PlusCircle size={15} /> Write Article
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'manage' ? 'active' : ''}`}
            onClick={() => setActiveTab('manage')}
          >
            Manage Articles ({articles.length})
          </button>
        </div>

        {statusMsg.text && (
          <div className={`admin-status ${statusMsg.type}`}>{statusMsg.text}</div>
        )}

        {activeTab === 'write' ? (
          <form className="admin-card admin-form" onSubmit={handlePublish}>
            <label className="admin-label">
              Headline *
              <input
                type="text"
                className="admin-input hindi-text"
                placeholder="Write a clear, strong headline"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </label>

            <label className="admin-label">
              Short Summary *
              <textarea
                rows={2}
                className="admin-textarea hindi-text"
                placeholder="1–2 sentence overview shown on the homepage"
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                required
              />
            </label>

            <div className="admin-row-3">
              <label className="admin-label">
                Language
                <select
                  className="admin-input"
                  value={form.language}
                  onChange={(e) => setForm({ ...form, language: e.target.value })}
                >
                  <option value="en">English (EN)</option>
                  <option value="hi">Hindi (HI)</option>
                </select>
              </label>

              <label className="admin-label">
                Tag
                <input
                  type="text"
                  className="admin-input"
                  placeholder="India, Economy, Tech..."
                  value={form.tag}
                  onChange={(e) => setForm({ ...form, tag: e.target.value })}
                />
              </label>

              <label className="admin-label">
                Read Time
                <input
                  type="text"
                  className="admin-input"
                  placeholder="4 min read"
                  value={form.readTime}
                  onChange={(e) => setForm({ ...form, readTime: e.target.value })}
                />
              </label>
            </div>

            <div className="admin-upload-box">
              <label className="admin-upload-label">
                <ImagePlus size={16} />
                <span>{imageData ? 'Change Article Image' : 'Upload Article Image (optional, max 2 MB)'}</span>
                <input type="file" accept="image/*" onChange={handleImagePick} hidden />
              </label>
              {imageData && (
                <div className="admin-img-preview-wrap">
                  <img src={imageData.previewUrl} alt="Preview" className="admin-img-preview" />
                  <button
                    type="button"
                    className="admin-img-remove"
                    onClick={() => setImageData(null)}
                    aria-label="Remove image"
                  >
                    <X size={14} /> Remove
                  </button>
                </div>
              )}
              {imageData && (
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Photo credit (optional, e.g. Photo: Unsplash)"
                  value={form.imageCredit}
                  onChange={(e) => setForm({ ...form, imageCredit: e.target.value })}
                />
              )}
            </div>

            <label className="admin-label">
              Article Body * <span className="admin-hint">(Blank line = new paragraph · Start a line with ## for heading · • for bullet)</span>
              <textarea
                rows={12}
                className="admin-textarea hindi-text"
                placeholder={'## Why It Matters\n\nWrite your first paragraph here...\n\n• Point one\n• Point two'}
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                required
              />
            </label>

            <label className="admin-label">
              Key Takeaways <span className="admin-hint">(optional, one point per line)</span>
              <textarea
                rows={3}
                className="admin-textarea hindi-text"
                placeholder="First takeaway&#10;Second takeaway"
                value={form.highlights}
                onChange={(e) => setForm({ ...form, highlights: e.target.value })}
              />
            </label>

            <label className="admin-label">
              Sources &amp; References <span className="admin-hint">(optional, format: Name | https://example.com)</span>
              <textarea
                rows={2}
                className="admin-textarea"
                placeholder="Press Information Bureau | https://pib.gov.in"
                value={form.sourcesText}
                onChange={(e) => setForm({ ...form, sourcesText: e.target.value })}
              />
            </label>

            <button type="submit" className="admin-primary-btn" disabled={publishing}>
              {publishing ? 'Publishing to dainikaayam.com...' : 'Publish Article'}
            </button>
          </form>
        ) : (
          <section className="admin-card">
            {loadingArticles ? (
              <p className="admin-sub">Loading articles from GitHub...</p>
            ) : articles.length === 0 ? (
              <p className="admin-sub">No articles published yet.</p>
            ) : (
              <div className="admin-article-list">
                {articles.map((art) => (
                  <div key={art.id} className="admin-article-row">
                    <div>
                      <div className="admin-article-meta">
                        <span>{art.tag}</span>
                        <span>·</span>
                        <span>{(art.language || 'en').toUpperCase()}</span>
                        <span>·</span>
                        <span>{art.date}</span>
                      </div>
                      <h3 className="admin-article-title hindi-text">{art.title}</h3>
                    </div>
                    <button
                      type="button"
                      className="admin-delete-btn"
                      onClick={() => handleDelete(art)}
                      disabled={deletingId === art.id}
                    >
                      <Trash2 size={14} />
                      <span>{deletingId === art.id ? 'Removing...' : 'Delete'}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
