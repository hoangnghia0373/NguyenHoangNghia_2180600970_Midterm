import { useEffect, useState } from "react";
import { getProduct } from "../api/products";

export default function ProductDetail({ id, onBack, onEdit }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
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

  useEffect(() => {
    let active = true;

    getProduct(id)
      .then((res) => {
        if (!active) return;
        setProduct(res.data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.error || err.message);
        setLoading(false);
      })

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="page">
        <div className="detail">
          <div className="detail__actions">
            <button className="btn" type="button" onClick={onBack}>
              Back
            </button>
          </div>
          <div className="card detail-card">
            <div className="detail-card__media skeleton" />
            <div className="detail-card__body">
              <div className="skeleton skeleton--line" />
              <div className="skeleton skeleton--line" />
              <div className="skeleton skeleton--line" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="page">
        <div className="alert alert--error">
          <div className="alert__title">Could not load product</div>
          <div className="alert__body">{error}</div>
          <div className="alert__actions">
            <button className="btn" type="button" onClick={onBack}>
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const formatPrice = (value) => {
    const num = Number(value);
    if (!Number.isFinite(num)) return "-";
    return `$${num.toLocaleString()}`;
  };

  return (
    <div className="page">
      <div className="detail">
        <div className="detail__actions">
          <button className="btn" type="button" onClick={onBack}>
            Back
          </button>
          {onEdit && (
            <button className="btn btn--primary" type="button" onClick={() => onEdit(product)}>
              Edit
            </button>
          )}
        </div>

        <div className="card detail-card">
          <div className="detail-card__media">
            <img
              className="detail-card__img"
              src={product.image || placeholderImage}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = placeholderImage;
              }}
            />
          </div>

          <div className="detail-card__body">
            <h1 className="detail__title">{product.name}</h1>
            <div className="detail__badges">
              <span className="badge">{product.category}</span>
              <span className={`pill ${Number(product.stock) === 0 ? "pill--danger" : ""}`}>
                {Number(product.stock) === 0 ? "Out of stock" : "In stock"}
              </span>
            </div>

            <div className="kv">
              <div className="kv__row">
                <div className="kv__key">Price</div>
                <div className="kv__val">{formatPrice(product.price)}</div>
              </div>
              <div className="kv__row">
                <div className="kv__key">Stock</div>
                <div className="kv__val">{product.stock}</div>
              </div>
              <div className="kv__row">
                <div className="kv__key">Product ID</div>
                <div className="kv__val">{product.id}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
