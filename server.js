require("dotenv").config(); 

const express = require("express"); 

const { MongoClient, ObjectId } = require("mongodb"); 

 

const app = express(); 

const PORT = 3000; 

app.use(express.json()); 

app.use(express.static("public")); 

const client = new MongoClient(process.env.MONGO_URI); 

 

async function startServer() { 

    await client.connect(); 

    console.log("Connected to MongoDB!"); 

 

    const db = client.db("mis201"); 

    const products = db.collection("products"); 

 

    // READ - Get all products 

    app.get("/api/products", async (req, res) => { 

        const result = await products.find({}).toArray(); 

        res.json(result); 

    }); 

    // CREATE - Add a new product 

    app.post("/api/products", async (req, res) => { 

        const newProduct = req.body; 

        const result = await products.insertOne(newProduct); 

        res.status(201).json(result); 

    });

    // UPDATE - Update an existing product 

    app.put("/api/products/:id", async (req, res) => { 

        const id = req.params.id; 

        const updatedProduct = req.body; 

    

        if (!ObjectId.isValid(id)) { 

            return res.status(400).json({ message: "Invalid ID" }); 

        } 

        const result = await products.updateOne( 

            { _id: new ObjectId(id) }, 

            { $set: updatedProduct } 

        ); 

        if (result.matchedCount === 0) { 

            return res.status(404).json({ message: "Product not found" }); 

        } 

        res.json(result); 

    }); 

    app.listen(PORT, () => { 

        console.log("Server running at http://localhost:3000"); 

    }); 

} 

startServer().catch(console.error);