const express = require("express");
const router = express.Router();
const controller = require("../controllers/productController");

router.get("/", controller.listProducts);

router.get("/add", controller.showAddForm);
router.post("/add", controller.upload.single("image"), controller.addProduct);

router.get("/edit/:id", controller.showEditForm);
router.post("/edit/:id", controller.upload.single("image"), controller.updateProduct);

router.get("/delete/:id", controller.deleteProduct);

module.exports = router;