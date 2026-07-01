const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const http = require("http");
require("dotenv").config();

const placesRoutes = require("./routes/places");
const ratingsRoutes = require("./routes/ratings");
const crowdRoutes = require("./routes/crowd");
const crowdPredictRoutes = require("./routes/crowdPredict");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const server = http.createServer(app);
const io = require("socket.io")(server, { cors: { origin: "*" } });

app.set("socketio", io);

// ROUTES
app.use("/places", placesRoutes);
app.use("/ratings", ratingsRoutes);
app.use("/crowd", crowdRoutes);
app.use("/predict", crowdPredictRoutes);

server.listen(process.env.PORT, () => {
  console.log("Backend running on port", process.env.PORT);
});
