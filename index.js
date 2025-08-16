require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion } = require('mongodb');
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");

const app = express();
const PORT = process.env.PORT || 6007;

app.use(express.json());
app.use(cors()); 



const uri = `mongodb+srv://${process.env.MONGODB_USER}:${process.env.MONGODB_PASSWORD}@cluster0.7olulz0.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    
    const userBrowserCollection = client.db("userCollection").collection("users");

    app.get('/users', async(req,res)=>{
      const  result = await userBrowserCollection.find().toArray();
      res.send(result)
    })

   
app.post('/signup', async (req, res) => {
  try {
    const newUser = req.body;
    console.log("Incoming Data:", newUser);

    // check user already exists
    const exists = await userBrowserCollection.findOne({ email: newUser.email });
    if (exists) {
      return res.status(409).json({ message: "User already exists" });
    }

    const hashPassword = bcrypt.hashSync(newUser.password, 14)

    // insert new user
    await userBrowserCollection.insertOne({...newUser, password: hashPassword});

    res.status(201).json({ message: "User created successfully" });
  } catch (error) {
    console.error("Signup Error:", error.message);
    res.status(500).json({ 
      message: "Something went wrong", 
      error: error.message 
    });
  }
});


// Sign er code structure 

app.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;

    // check user exists
    const user = await userBrowserCollection.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // check password
    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1d" } // token valid 1 day
    );

    res.status(200).json({
      message: "Signin successful",
      token,
      user: { id: user._id, email: user.email },
    });
  } catch (error) {
    console.error("Signin Error:", error.message);
    res.status(500).json({
      message: "Something went wrong",
      error: error.message,
    });
  }
});


    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);



app.get("/", (req, res) => {
  res.send("Server is running!");
});




app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
