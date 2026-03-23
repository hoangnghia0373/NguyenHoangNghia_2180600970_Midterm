import { useState } from "react";
import ProductList from "./components/ProductList";
import ProductForm from "./components/ProductForm";
import ProductDetail from "./components/ProductDetail";

function App() {
  const [view, setView] = useState("list"); // list | detail | form
  const [selected, setSelected] = useState(null);

  const showForm = (product = null) => { setSelected(product); setView("form"); }
  const showDetail = (id) => { setSelected(id); setView("detail"); }
  const showList = () => { setSelected(null); setView("list"); }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar__left">
          <div className="brand">Product Hub</div>
          <div className="subtitle">Manage products, stock and pricing</div>
        </div>
        <div className="topbar__actions">
          {view !== "list" && (
            <button className="btn" type="button" onClick={showList}>
              Back to list
            </button>
          )}
          {view === "list" && (
            <button className="btn btn--primary" type="button" onClick={() => showForm()}>
              Add product
            </button>
          )}
        </div>
      </header>

      <main className="content">
        {view === "list" && <ProductList onSelectEdit={showForm} onSelectView={showDetail} />}
        {view === "form" && <ProductForm key={selected?.id ?? "new"} selectedProduct={selected} onSaved={showList} />}
        {view === "detail" && <ProductDetail key={selected} id={selected} onBack={showList} onEdit={showForm} />}
      </main>
    </div>
  );
}

export default App;
