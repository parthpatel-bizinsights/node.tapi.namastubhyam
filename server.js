const express = require("express");
const cors = require("cors");
require("dotenv").config();

const HTTP_STATUS = require("./constans/httpStatus.constant.js");
const HTTP_CODE = require("./constans/httpCode.constant.js");

const apiError = require("./utils/error.util.js");

const app = express();

app.use(express.json());
app.use(cors("*"));

const indexRoute = require("./src/routes/index.route.js");

app.use("/tapi-namastubhyam", indexRoute);

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof apiError) {
    return res.status(err.http_status).json({
      http_status: err.http_status,
      http_code: err.http_code,
      message: err.message,
      data: err.data,
    });
  }

  return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    http_status: err.http_status,
    http_code: HTTP_CODE.INTERNAL_SERVER_ERROR,
    message: err.message,
    data: null,
  });
});

const PORT = process.env.PORT || 3030;

app.listen(PORT, () => {
  console.log(`app is Runnig In Port ${PORT}`);
});
