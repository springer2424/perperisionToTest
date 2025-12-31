import express from "express";
import { createProduct, getProductById, getProducts } from "../controllers/products.js";


const router = express.Router();

router.route("/").post(createProduct).get(getProducts)
router.route("/:id").get(getProductById)

export default router;