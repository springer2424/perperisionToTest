import { ObjectId } from "mongodb";

//  4: POST /api/products (MongoDB)
// _id (ObjectId)

export const createProduct = async (req, res) => {
  try {
    const mongoConn = req.mongoConn;
    const productsCollection = mongoConn.collection("products");

    const newProduct = {
      name: req.body.name,
      description: req.body.description,
      price: req.body.price,
      category: req.body.category,
      stock: req.body.stock || 0,
      totalOrdersCount: req.body.totalOrdersCount || 0,
      price: req.body.price,
      created_at: new Date(),
      updated_at: new Date(),
    };

    const posted = await productsCollection.insertOne(newProduct);

    const product = await productsCollection.findOne({
      _id: posted.insertedId,
    });
    res.status(201).json({ msg: "success", data: product });
  } catch (err) {
    console.error(err);
    // Handle duplicate key error (unique index violation)
    if (err.code === 11000) {
      return res.status(409).json({
        msg: "error",
        data: null,
        message: "A posted with this name already exists",
      });
    }
    res.status(500).json({ msg: "error: " + err.message, data: null });
  }
};

// 5: GET /api/products (MongoDB)
// Create endpoints to retrieve products:

export const getProducts = async (req, res) => {
  try {
    const { category } = req.query;
    const mongoConn = req.mongoConn;
    const productsCollection = mongoConn.collection("products");

    let query = {};

    if (category) {
      query.category = category;
    }

    const productsArr = await productsCollection.find(query).toArray();

    res.status(200).json({ msg: "success", data: productsArr });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "error: " + err.message, data: null });
  }
};

// GET /api/products/:id

export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const mongoConn = req.mongoConn;
    const productsCollection = mongoConn.collection("products");

    if (!ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, data: {}, message: "Invalid id format" });
    }

    const objectId = ObjectId.createFromHexString(id);
    const product = await productsCollection.findOne({ _id: objectId });

    if (!product) {
      res.status(404).json({ success: false, data: {} });
    } else {
      res.status(200).json({ success: true, data: product });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: error.message });
  }
};
