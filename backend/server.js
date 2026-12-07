const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

require("dotenv").config();
console.log("SUPABASE URL:", process.env.SUPABASE_URL);
const app = express();

app.use(cors({
  origin: "http://localhost:5173"
}));
app.use(express.json());

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY
);

app.use(cors({
  origin: "http://localhost:5173"
}));
app.use(express.json());

app.get("/", (req, res) => {
    res.send("E-Commerce Backend Running Successfully!");
});

const PORT = process.env.PORT || 5001;
// Get all products from Supabase
app.get("/api/products", async (req, res) => {
const { data, error } = await supabase
.from("products")
.select("*");

if (error) {
    return res.status(500).json({
        message: error.message
    });
}

res.json(data);

});
app.post("/api/orders", async (req, res) => {
  try {
    const { customer_email, items, total } = req.body;

    const { data, error } = await supabase
      .from("orders")

      .insert([
        {
          customer_email,
          items,
          total,
          status: "Pending"
        }
      ])
      

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    res.status(201).json({
      message: "Order placed successfully!",
      order: data
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
app.post("/api/products", async (req, res) => {
  try {
    const { name, description, price, stock } = req.body;

    const { data, error } = await supabase
      .from("products")
      .insert([
        { name, description, price, stock }
      ]);

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    res.status(201).json({
      message: "Product added successfully!"
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
app.delete("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      return res.status(500).json({ message: error.message });
    }

    res.json({ message: "Product deleted successfully!" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

