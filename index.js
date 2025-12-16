const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Route Auth
const authRoute = require("./routes/authRoute");
app.use("/api/auth", authRoute);

// Route SKHM
const skhmRoute = require("./routes/skhmRoute");
app.use("/api/skhm", skhmRoute);

// Route KTP
const ktpRoute = require("./routes/ktpRoute");
app.use("/api/ktp", ktpRoute);

app.listen(5000, () => console.log("Server running on port 5000"));
