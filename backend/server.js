const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");

const app = express();
app.use(express.json());
app.use(cors());

// DB CONNECT
mongoose.connect("mongodb://127.0.0.1:27017/jobPortalDB")
.then(() => console.log("MongoDB Connected ✅"));

// ================= MODELS =================

const User = mongoose.model("User", {
    name: String,
    email: String,
    password: String
});

const Job = mongoose.model("Job", {
    title: String,
    company: String,
    location: String
});

const Application = mongoose.model("Application", {
    userEmail: String,
    jobId: String,
    title: String,
    company: String
});

// ================= REGISTER =================
app.post("/register", async (req, res) => {

    const { name, email, password } = req.body;

    const exist = await User.findOne({ email });
    if (exist) return res.send("User already exists ❌");

    const hashed = await bcrypt.hash(password, 10);

    await User.create({ name, email, password: hashed });

    res.send("Registered successfully ✅");
});

// ================= LOGIN =================
app.post("/login", async (req, res) => {

    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.json({ message: "User not found ❌" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.json({ message: "Wrong password ❌" });

    res.json({
        message: "Login successful",
        user: user
    });
});

// ================= ADD JOB =================
app.post("/add-job", async (req, res) => {

    const { title, company, location } = req.body;

    await Job.create({ title, company, location });

    res.send("Job added ✅");
});

// ================= GET JOBS =================
app.get("/jobs", async (req, res) => {

    const jobs = await Job.find();
    res.json(jobs);
});

// ================= DELETE JOB =================
app.delete("/delete-job/:id", async (req, res) => {

    await Job.findByIdAndDelete(req.params.id);

    res.send("Job deleted ✅");
});

// ================= APPLY JOB =================
app.post("/apply", async (req, res) => {

    const { userEmail, jobId, title, company } = req.body;

    await Application.create({ userEmail, jobId, title, company });

    res.send("Applied successfully ✅");
});

// ================= GET APPLIED JOBS =================
app.get("/applications/:email", async (req, res) => {

    const data = await Application.find({ userEmail: req.params.email });
    res.json(data);
});

// ================= START =================
app.listen(5000, () => {
    console.log("Server running on port 5000 🚀");
});
