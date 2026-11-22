const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");
  })
  .catch((err) => {
    console.log("MongoDB connection error:", err);
  });

// Employee Schema
const employeeSchema = new mongoose.Schema(
  {
    EmpName: {
      type: String,
      required: true,
    },
    Email: {
      type: String,
      required: true,
      unique: true
    },
    Role: {
      type: String,
      required: true,
    }
  }
);

// Employee Model
const User = mongoose.model("User", employeeSchema, "users");

// GET - Fetch all employees

app.get("/users", async (req, res) => {
  try {
    const users = await User.find();

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No data found"
      });
    }

    return res.status(200).json({
      success: true,
      message: users
    });

  } catch (err) {
    console.log("GET ERROR:", err);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

// post
app.post("/users", async (req, res) => {
  try {
    const { EmpName, Email, Role } = req.body;

    const newUser = new User({
      EmpName,
      Email,
      Role,
    });

    const savedUser = await newUser.save();

    res.status(201).json({
      success: true,
      message: "Employee added successfully",
      user: savedUser,
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// patch
app.patch("/users/:id", async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "Employee not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      user: updatedUser
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// DELETE METHOD - DELETE EMPLOYEE
app.delete("/users/:id", async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(
      req.params.id
    );

    if (!deletedUser) {
      return res.status(404).json({
        success: false,
        message: "Employee not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Employee deleted successfully"
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});



// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
