// server.js
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ---------------- MongoDB Connection ----------------
const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://vivek:123@cluster0.5wv7wky.mongodb.net/passkey?appName=Cluster0";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB connected ✅"))
  .catch((err) => console.log("MongoDB connection error:", err));

// ---------------- Mongoose Model ----------------
const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  tags: [String],
  githubLink: String,
  liveDemoLink: String,
  authorUid: String,
  comments: [
    {
      userUid: String,
      username: String,
      text: String,
      createdAt: { type: Date, default: Date.now },
    },
  ],
  favorites: [String],
  ratings: [
    {
      userUid: String,
      rating: { type: Number, min: 1, max: 5 },
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

const Project = mongoose.model("Project", projectSchema);

// ---------------- Fake Auth Middleware ----------------
const fakeAuth = (req, res, next) => {
  req.user = { uid: "testuser", name: "Test User" };
  next();
};

// ---------------- Routes ----------------
app.get("/", (req, res) => res.send("Peer Project Hub API Running 🚀"));

// Create project
app.post("/api/projects", fakeAuth, async (req, res) => {
  try {
    const project = new Project({ ...req.body, authorUid: req.user.uid });
    await project.save();
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all projects
app.get("/api/projects", async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single project
app.get("/api/projects/:id", async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update project
app.put("/api/projects/:id", fakeAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (project.authorUid !== req.user.uid) return res.status(403).json({ message: "Forbidden" });

    Object.assign(project, req.body);
    await project.save();
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete project
app.delete("/api/projects/:id", fakeAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (project.authorUid !== req.user.uid) return res.status(403).json({ message: "Forbidden" });

    await project.deleteOne();
    res.json({ message: "Project deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add comment
app.post("/api/projects/:id/comments", fakeAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const comment = { ...req.body, userUid: req.user.uid, username: req.user.name };
    project.comments.push(comment);
    await project.save();

    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Toggle favorite
app.post("/api/projects/:id/favorite", fakeAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const userUid = req.user.uid;
    if (project.favorites.includes(userUid)) {
      project.favorites = project.favorites.filter((uid) => uid !== userUid);
    } else {
      project.favorites.push(userUid);
    }

    await project.save();
    res.json({ favorites: project.favorites });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Rate project
app.post("/api/projects/:id/rate", fakeAuth, async (req, res) => {
  try {
    const { rating } = req.body;
    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ message: "Rating must be 1-5" });

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const userUid = req.user.uid;
    const existing = project.ratings.find((r) => r.userUid === userUid);

    if (existing) existing.rating = rating;
    else project.ratings.push({ userUid, rating });

    await project.save();
    res.json({ ratings: project.ratings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT} 🚀`));
