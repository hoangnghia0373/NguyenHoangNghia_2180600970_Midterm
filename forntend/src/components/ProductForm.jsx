// import { useEffect, useState } from "react";
// import { getProducts, deleteProduct } from "../api/products";

// export default function ProductList({ onSelectEdit, onSelectView }) {
//   const [products, setProducts] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   const fetchProducts = async () => {
//     try {
//       setLoading(true);
//       const res = await getProducts();
//       setProducts(res.data);
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDelete = async (id) => {
//     if (!confirm("Delete this product?")) return;
//     await deleteProduct(id);
//     fetchProducts();
//   };

//   useEffect(() => { fetchProducts(); }, []);

//   if (loading) return <p>Loading...</p>;
//   if (error) return <p>Error: {error}</p>;

//   return (
//     <table border="1" cellPadding="5">
//       <thead>
//         <tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr>
//       </thead>
//       <tbody>
//         {products.map(p => (
//           <tr key={p.id}>
//             <td>{p.name}</td>
//             <td>{p.category}</td>
//             <td>${p.price}</td>
//             <td>{p.stock}</td>
//             <td>
//               <button onClick={() => onSelectView(p.id)}>View</button>
//               <button onClick={() => onSelectEdit(p)}>Edit</button>
//               <button onClick={() => handleDelete(p.id)}>Delete</button>
//             </td>
//           </tr>
//         ))}
//       </tbody>
//     </table>
//   );
// }

import { useState } from "react";
import { addProduct, updateProduct } from "../api/products";

export default function ProductForm({ selectedProduct, onSaved }) {
  const [name, setName] = useState(selectedProduct?.name ?? "");
  const [category, setCategory] = useState(selectedProduct?.category ?? "");
  const [price, setPrice] = useState(selectedProduct?.price ?? 0);
  const [image, setImage] = useState(selectedProduct?.image ?? "");
  const [stock, setStock] = useState(selectedProduct?.stock ?? 0);
  const [saving, setSaving] = useState(false);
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
        <text x="50%" y="52%" text-anchor="middle" font-family="Segoe UI, Roboto, sans-serif" font-size="28" fill="#6b6375">Preview</text>
      </svg>`
    );

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedName = String(name).trim();
    const trimmedCategory = String(category).trim();
    const trimmedImage = String(image).trim();
    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (!trimmedName || !trimmedCategory || !trimmedImage) {
      setError("Please fill all fields.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Price must be greater than 0.");
      return;
    }
    if (!Number.isFinite(numericStock) || numericStock < 0) {
      setError("Stock must be 0 or greater.");
      return;
    }

    try {
      setSaving(true);
      setError(null);
      if (selectedProduct) {
        // Edit product
        await updateProduct(selectedProduct.id, {
          name: trimmedName,
          category: trimmedCategory,
          price: numericPrice,
          image: trimmedImage,
          stock: numericStock
        });
      } else {
        // Add new product
        await addProduct({
          name: trimmedName,
          category: trimmedCategory,
          price: numericPrice,
          image: trimmedImage,
          stock: numericStock
        });
      }

      onSaved(); // reload list
    } catch (err) {
      const message = err.response?.data?.error || err.message;
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">{selectedProduct ? "Edit product" : "Create product"}</h1>
          <p className="page__subtitle">Add image, pricing and stock details</p>
        </div>
        {selectedProduct && (
          <div className="page__meta">
            <span className="pill">ID: {selectedProduct.id}</span>
          </div>
        )}
      </div>

      <form className="card form-card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-panel">
            {error && (
              <div className="alert alert--error">
                <div className="alert__title">Please check your input</div>
                <div className="alert__body">{error}</div>
              </div>
            )}

            <label className="field">
              <span className="field__label">Name</span>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Product name"
                autoFocus
              />
            </label>

            <label className="field">
              <span className="field__label">Category</span>
              <input
                className="input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Phone"
              />
            </label>

            <div className="form-row">
              <label className="field">
                <span className="field__label">Price</span>
                <input
                  className="input"
                  type="number"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0"
                />
              </label>
              <label className="field">
                <span className="field__label">Stock</span>
                <input
                  className="input"
                  type="number"
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="0"
                />
              </label>
            </div>

            <label className="field">
              <span className="field__label">Image URL</span>
              <input
                className="input"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://..."
              />
            </label>

            <div className="actions">
              <button className="btn btn--primary" type="submit" disabled={saving}>
                {saving ? "Saving..." : selectedProduct ? "Save changes" : "Create"}
              </button>
              <button className="btn" type="button" onClick={onSaved} disabled={saving}>
                Cancel
              </button>
            </div>
          </div>

          <div className="preview">
            <div className="preview__label">Preview</div>
            <div className="preview__box">
              <img
                className="preview__img"
                src={String(image).trim() || placeholderImage}
                alt="preview"
                onError={(e) => {
                  e.currentTarget.src = placeholderImage;
                }}
              />
            </div>
            <div className="preview__meta">
              <div className="preview__name">{String(name).trim() || "Product name"}</div>
              <div className="preview__sub">
                {String(category).trim() || "Category"} • {Number(price) ? `$${Number(price).toLocaleString()}` : "$0"} •{" "}
                {Number(stock) === 0 ? "Out of stock" : `${Number(stock) || 0} in stock`}
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
