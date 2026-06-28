const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");

const app = express();

app.set("view engine", "ejs");

app.use(bodyParser.urlencoded({ extended: true }));

app.use(
  session({
    secret: "ecommerce",
    resave: false,
    saveUninitialized: true,
  })
);

app.use(express.static("public"));

app.use((req, res, next) => {
  const cart = req.session.cart || [];

  res.locals.cartCount = cart.length;
  res.locals.user = req.session.user;

  next();
});

const products = [
  {
    id: 1,
    name: "Laptop",
    price: 50000,
    image: "/images/laptop.png",
    description: "Powerful laptop with Intel Core i7 processor, 16GB RAM, 512GB SSD and Full HD display. Perfect for programming, gaming and professional work."
  },
  {
    id: 2,
    name: "Mobile",
    price: 20000,
    image: "/images/mobile.png",
    description: "Latest smartphone with 8GB RAM, 128GB Storage, 5000mAh battery and 50MP AI Camera."
  },
  {
    id: 3,
    name: "Headphones",
    price: 3000,
    image: "/images/headphone.png",
    description: "Wireless Bluetooth headphones with deep bass, noise cancellation and up to 30 hours battery backup."
  }
];

function checkLogin(req, res, next) {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    next();
}

app.get("/", (req, res) => {

    const search = req.query.search || "";

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(search.toLowerCase())
    );

    res.render("home", {
        products: filteredProducts,
        search: search
    });

});


app.get("/product/:id", (req, res) => {
  const product = products.find(
    (p) => p.id == req.params.id
  );

  res.render("product", { product });
});

app.get("/register", (req, res) => {
  res.render("register");
});

app.post("/register", (req, res) => {
  res.redirect("/login");
});

app.get("/login", (req, res) => {

    const message = req.session.message;

    req.session.message = null;

    res.render("login", { message });

});

app.post("/login", (req, res) => {

    req.session.user = req.body["login_email"];

    console.log("Logged In:", req.body["login_email"]);

    res.redirect("/");
});
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

app.get("/add-cart/:id", (req, res) => {

    if (!req.session.user) {

        req.session.message =
            "🔒 Please login first to continue shopping.";

        return res.redirect("/login");
    }

    const product = products.find(
        p => p.id == req.params.id
    );

    if (!req.session.cart) {
        req.session.cart = [];
    }

    req.session.cart.push(product);

    res.redirect("/cart");
});
app.get("/cart", (req, res) => {

    const cart = req.session.cart || [];

    const total = cart.reduce((sum, item) => sum + item.price, 0);

    console.log("Cart:", cart);
    console.log("Total:", total);

    res.render("cart", {
        cart,
        total
    });

});
app.get("/remove-cart/:index", (req, res) => {

    if (req.session.cart) {

        req.session.cart.splice(req.params.index, 1);

    }

    res.redirect("/cart");

});
app.get("/checkout", (req, res) => {

    if (!req.session.user) {

        req.session.message =
            "Please login first to continue shopping.";

        return res.redirect("/login");

    }

    res.render("checkout");

});

app.post("/place-order", (req, res) => {

    req.session.cart = [];

    res.render("success", {

        customer: req.body

    });

});

app.get("/about", (req, res) => {
    res.render("about");
});

app.get("/contact", (req, res) => {
    res.render("contact");
});

app.get("/faq", (req, res) => {
    res.render("faq");
});

app.listen(3000, () => {
  console.log("Server Running on Port 3000");
});