const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const dataPath = path.join(__dirname, "products.json");

// Helpers
const readProducts = () => JSON.parse(fs.readFileSync(dataPath, "utf-8"));
const writeProducts = (data) => fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));

const validateAndNormalizeProduct = (body) => {
  if (!body || typeof body !== "object") return { ok: false, error: "Missing fields" };

  const requiredFields = ["name", "category", "price", "image", "stock"];
  const missing = requiredFields.filter((k) => !(k in body));
  if (missing.length) return { ok: false, error: "Missing fields" };

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const image = typeof body.image === "string" ? body.image.trim() : "";

  const price = typeof body.price === "number" ? body.price : Number(body.price);
  const stock = typeof body.stock === "number" ? body.stock : Number(body.stock);

  if (!name || !category || !image) return { ok: false, error: "Missing fields" };
  if (!Number.isFinite(price) || price <= 0) return { ok: false, error: "Invalid price or stock" };
  if (!Number.isFinite(stock) || stock < 0) return { ok: false, error: "Invalid price or stock" };

  return { ok: true, value: { name, category, price, image, stock } };
};

// GET all products
app.get("/products", (req, res) => {
  const { category, search } = req.query;
  let products = readProducts();
  if (category) products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
  if (search) products = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  res.json(products);
});

// GET product by id
app.get("/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const product = readProducts().find(p => p.id === id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
});

// POST new product
app.post("/products", (req, res) => {
  const validated = validateAndNormalizeProduct(req.body);
  if (!validated.ok) return res.status(400).json({ error: validated.error });

  const products = readProducts();
  const newId = products.reduce((maxId, p) => Math.max(maxId, Number(p.id) || 0), 0) + 1;
  const newProduct = {
    id: newId,
    ...validated.value
  };
  products.push(newProduct);
  writeProducts(products);
  res.status(201).json(newProduct);
});

// PUT update product
app.put("/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const products = readProducts();

  const index = products.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ error: "Product not found" });

  const validated = validateAndNormalizeProduct(req.body);
  if (!validated.ok) return res.status(400).json({ error: validated.error });

  products[index] = { ...products[index], ...validated.value };
  writeProducts(products);

  res.json(products[index]);
});

// DELETE product
app.delete("/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  let products = readProducts();
  const index = products.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ error: "Product not found" });

  const deleted = products.splice(index, 1);
  writeProducts(products);
  res.json({ message: "Deleted successfully", product: deleted[0] });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
