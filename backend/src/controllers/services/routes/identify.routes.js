const express = require("express");
const { identifyHandler } = require("../../../controllers/identify.controller");

const router = express.Router();

router.post("/", identifyHandler);

module.exports = router;