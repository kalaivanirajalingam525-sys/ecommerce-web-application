 import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [role, setRole] = useState("User");
const [loggedIn, setLoggedIn] = useState(false);
const [newProduct, setNewProduct] = useState({
  name: "",
  description: "",
  price: "",
  stock: ""
});
  const [error, setError] = useState("");
  const addToCart = (product) => {
  setCart([...cart, product]);
  alert("Product added to cart!");
};
const handleLogin = () => {
  if (email === "" || password === "") {
    alert("Please enter email and password");
    return;
  }

  setLoggedIn(true);
  alert("Login successful!");
};
  useEffect(() => {
    fetch("/api/products")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch products");
        }
        return res.json();
      })
      .then((data) => {
        setProducts(data);
      })
      .catch((err) => {
        console.log(err);
        setError(err.message);
      });
  }, []);
const handleDelete = async (id) => {
  try {
    const response = await fetch(`/api/products/${id}`, {
      method: "DELETE"
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message);
    }

    alert("Product deleted successfully!");
    setProducts(products.filter((product) => product.id !== id));

  } catch (error) {
    alert(error.message);
  }
};
const handleAddProduct = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch("/api/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ...newProduct,
        price: Number(newProduct.price),
        stock: Number(newProduct.stock)
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message);
    }

    alert("Product added successfully!");

    setNewProduct({
      name: "",
      description: "",
      price: "",
      stock: ""
    });

    const updated = await fetch("/api/products");
    const productsData = await updated.json();
    setProducts(productsData);

  } catch (error) {
    alert(error.message);
  }
};
  return (
    <div>
      {!loggedIn ? (
  <div className="login">
    <h2>Login / Register</h2>

    <input
      type="email"
      placeholder="Enter Email"
      value={email}
      onChange={(e) => setEmail(e.target.value)}
    />

    <input
      type="password"
      placeholder="Enter Password"
      value={password}
      onChange={(e) => setPassword(e.target.value)}
    />

    <select value={role} onChange={(e) => setRole(e.target.value)}>
      <option value="User">User</option>
      <option value="Admin">Admin</option>
    </select>

    <button onClick={handleLogin}>Login / Register</button>
  </div>
) : (
  <>
    <h3>Welcome! Role: {role}</h3>
    <button onClick={() => {
  setLoggedIn(false);
  setEmail("");
  setPassword("");
  setRole("User");
}}>
  Logout
</button>

    {role === "Admin" && (
  <div>
    <h2>Admin Dashboard</h2>
    <p>Welcome Admin!</p>

    <h3>Product Management</h3>

    <button onClick={() => window.location.reload()}>
      Refresh Products
    </button>
    <form onSubmit={handleAddProduct}>
  <h3>Add New Product</h3>

  <input
    type="text"
    placeholder="Product Name"
    value={newProduct.name}
    onChange={(e) =>
      setNewProduct({ ...newProduct, name: e.target.value })
    }
    required
  />

  <input
    type="text"
    placeholder="Description"
    value={newProduct.description}
    onChange={(e) =>
      setNewProduct({ ...newProduct, description: e.target.value })
    }
    required
  />

  <input
    type="number"
    placeholder="Price"
    value={newProduct.price}
    onChange={(e) =>
      setNewProduct({ ...newProduct, price: e.target.value })
    }
    required
  />

  <input
    type="number"
    placeholder="Stock"
    value={newProduct.stock}
    onChange={(e) =>
      setNewProduct({ ...newProduct, stock: e.target.value })
    }
    required
  />

  <button type="submit">Add Product</button>
</form>
  </div>
)}
  </>
)}
      <h1>My E-Commerce Store</h1>
      <h2>Our Products</h2>
      <h2>My Cart ({cart.length})</h2>
      {cart.map((item, index) => (
  <p key={index}>
    {item.name} - ₹{item.price}
  </p>
))}

<h3>
  Total: ₹{cart.reduce((total, item) => total + Number(item.price), 0)}
</h3>
<button
  onClick={async () => {
    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    if (!loggedIn) {
      alert("Please login first!");
      return;
    }

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          customer_email: email,
          items: cart,
          total: cart.reduce(
            (sum, item) => sum + Number(item.price), 0
          )
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Order failed");
      }

      alert("Order placed successfully!");
      setCart([]);
    } catch (error) {
      alert(error.message);
    }
  }}
>
  Checkout
</button>

      {error && <p>{error}</p>}

      {products.length === 0 && !error && <p>Loading products...</p>}

      <div className="products">
        {products.map((product) => (
          <div className="card" key={product.id}>
            <h3>{product.name}</h3>
            <p>{product.description}</p>
            <h3>₹{product.price}</h3>
            <p>Stock: {product.stock}</p>
            <button onClick={() => addToCart(product)}>
  Add to Cart
</button>
{loggedIn && role === "Admin" && (
  <button onClick={() => handleDelete(product.id)}>
    Delete Product
  </button>
)}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;