import { ObjectId } from "mongodb";

// 6: POST /api/orders (MySQL + MongoDB)

// Route: POST /api/orders
// Controller: createOrder in controllers/orders.js
// Body: { "productId": "mongoObjectId", "quantity": 2, "customerName": "John Doe" }
// Cross-database validation: First check if product exists in MongoDB
// Calculate totalPrice = quantity * product.price
// Insert order into MySQL
// Increment totalOrdersCount in MongoDB product document
// Response 201: Created order
// Response 404: Product not found

// id (INT, PRIMARY KEY, AUTO_INCREMENT)
// productId (VARCHAR(24), references MongoDB _id as string)
// quantity (INT, required)
// customerName (VARCHAR(255), required)
// totalPrice (DECIMAL(10,2), calculated: quantity * product.price)
// orderDate (DATETIME, default: CURRENT_TIMESTAMP)
export const createOrder = async (req, res) => {
  try {
    const mongoConn = req.mongoConn;
    const sqlConn = req.sqlConn;
    const productsCollection = mongoConn.collection("products");
    const { productId, quantity, customerName } = req.body;
    if (!productId || !quantity || !customerName) {
      return res
        .status(400)
        .json({
          success: false,
          data: {},
          message: "productId&quantity&customerName recwayed",
        });
    }
    if (!ObjectId.isValid(productId)) {
      return res
        .status(400)
        .json({ success: false, data: {}, message: "Invalid id format" });
    }

    const objectId = ObjectId.createFromHexString(productId);
    const product = await productsCollection.findOne({ _id: objectId });

    if (!product) {
      return res
        .status(404)
        .json({ success: false, data: {}, msg: "prodact not faond" });
    }
    if (product.stock <= 0 || quantity > product.stock) {
      return res
        .status(400)
        .json({ success: false, data: {}, message: "prodact out of stock" });
    }

    const totalPrice = quantity * product.price;

    const [result] = await sqlConn.query(
      "INSERT INTO todos (productId, quantity, customerName, totalPrice) VALUES (?, ?, ?, ?)",
      [productId, quantity, customerName, totalPrice]
    );
    await productsCollection.updateOne(
      { _id: objectId },
      { $inc: { totalOrdersCount: 1 } }
    );
    res.status(201).json({
      success: true,
      data: {
        orderId: result.insertId,
        productId,
        quantity,
        customerName,
        totalPrice,
      },
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, data: err.message });
  }
};

export const getOrder = async (req,res)=>{
    try {
        const sqlConn = req.mysqlConn;
        const {id} = req.params;
        if (isNaN(id)){
            return res.status(400).json({ success: false, data: {}, message: "Invalid id format" });
        }
        const [rows] = await sqlConn.query(
            "SELECT * FROM orders WHERE id = ?",
            [id]
        )
        if (rows.length ===0){
            return res.status(404).json({ success: false, data: {}, message: "Order not found" });
        }
        res.status(200).json({ success: true, data: rows[0] });
    }catch(err){
        console.log(err)
        res.status(500).json({ success: false, data: err.message })
        ;

    }
}

export const getOrders = async (req,res)=>{
    try {
        const mysqlDb = req.mysqlConn;
    const { productId } = req.query;
    let query = "SELECT * FROM orders where 1=1";
    const params = [];
    if (productId) {
        query += " AND productId = ?";
        params.push(productId);
    }
    const [rows] = await mysqlDb.query(query, params);
    res.status(200).json({ success: true, data: rows });

  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "error" + err.message, data: null });
  }
}