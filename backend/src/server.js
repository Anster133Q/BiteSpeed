const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const identifyRoutes = require("./controllers/services/routes/identify.routes");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/identify", identifyRoutes);

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});