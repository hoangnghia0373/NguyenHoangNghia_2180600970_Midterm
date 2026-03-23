import { useEffect, useMemo, useState } from "react";
import { deleteProduct, getProducts } from "../api/products";

export default function ProductList({ onSelectEdit, onSelectView }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");

  const placeholderImage =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#f4f3ec"/>
            <stop offset="1" stop-color="#e5e4e7"/>
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#g)"/>
        <text x="50%" y="52%" text-anchor="middle" font-family="Segoe UI, Roboto, sans-serif" font-size="28" fill="#6b6375">No image</text>
      </svg>`
    );

  const buildParams = () => {
    const params = {};
    const c = category.trim();
    const s = search.trim();
    if (s) params.search = s;
    if (c) params.category = c;
    return Object.keys(params).length ? params : undefined;
  };

  const fetchProducts = async (params) => {
    try {
      setLoading(true);
      setError(null);
      const res = await getProducts(params);
      setProducts(res.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    try {
      await deleteProduct(id);
      fetchProducts(buildParams());
    } catch (err) {
      alert(err.response?.data?.error || err.message);
    }
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchProducts(buildParams());
  };

  const handleClear = () => {
    setCategory("");
    setSearch("");
    fetchProducts();
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    return Array.from(
      new Set(products.map((p) => p.category).filter(Boolean).map((c) => String(c)))
    ).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const formatPrice = (value) => {
    const num = Number(value);
    if (!Number.isFinite(num)) return "-";
    return `$${num.toLocaleString()}`;
  };

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Products</h1>
          <p className="page__subtitle">Search, filter and manage your inventory</p>
        </div>
        <div className="page__meta">
          <span className="pill">{products.length} items</span>
        </div>
      </div>

      <form className="toolbar" onSubmit={handleFilterSubmit}>
        <div className="field">
          <span className="field__label">Search</span>
          <input
            className="input"
            placeholder="e.g. iPhone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="field">
          <span className="field__label">Category</span>
          <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar__actions">
          <button className="btn btn--primary" type="submit" disabled={loading}>
            {loading ? "Loading..." : "Apply"}
          </button>
          <button className="btn" type="button" onClick={handleClear} disabled={loading}>
            Clear
          </button>
        </div>
      </form>

      {error && (
        <div className="alert alert--error">
          <div className="alert__title">Could not load products</div>
          <div className="alert__body">{error}</div>
          <div className="alert__actions">
            <button className="btn" type="button" onClick={() => fetchProducts(buildParams())}>
              Retry
            </button>
          </div>
        </div>
      )}

      <div className="grid">
        {loading &&
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card skeleton" />
          ))}

        {!loading &&
          !error &&
          products.map((p) => (
            <article key={p.id} className="card product-card">
              <button className="product-card__media" type="button" onClick={() => onSelectView(p.id)}>
                <img
                  className="product-card__img"
                  src={p.image || placeholderImage}
                  alt={p.name}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = placeholderImage;
                  }}
                />
              </button>

              <div className="product-card__body">
                <div className="product-card__top">
                  <button className="product-card__name" type="button" onClick={() => onSelectView(p.id)}>
                    {p.name}
                  </button>
                  <span className="badge">{p.category}</span>
                </div>

                <div className="product-card__metrics">
                  <div className="metric">
                    <span className="metric__label">Price</span>
                    <span className="metric__value">{formatPrice(p.price)}</span>
                  </div>
                  <div className="metric">
                    <span className="metric__label">Stock</span>
                    <span className={`metric__value ${Number(p.stock) === 0 ? "text--danger" : ""}`}>
                      {Number(p.stock) === 0 ? "Out of stock" : p.stock}
                    </span>
                  </div>
                </div>

                <div className="product-card__actions">
                  <button className="btn" type="button" onClick={() => onSelectView(p.id)}>
                    View
                  </button>
                  <button className="btn" type="button" onClick={() => onSelectEdit(p)}>
                    Edit
                  </button>
                  <button className="btn btn--danger" type="button" onClick={() => handleDelete(p.id)}>
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
      </div>
    </div>
  );
}
