require("dotenv").config();
const app = require("./app");
const connectDb = require("./config/db");

const port = Number(process.env.PORT || 5000);

(async () => {
  await connectDb();
  app.listen(port, () => {
    console.log(`Backend running on port ${port}`);
  });
})();
