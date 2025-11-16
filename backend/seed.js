// seed.js
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

// ---------------- MongoDB ----------------
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("MongoDB connected ✅"))
.catch((err) => console.log("MongoDB connection error:", err));

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  tags: [String],
  githubLink: String,
  liveDemoLink: String,
  authorUid: String,
  comments: [
    { userUid: String, username: String, text: String, createdAt: { type: Date, default: Date.now } },
  ],
  favorites: [String],
  ratings: [{ userUid: String, rating: { type: Number, min: 1, max: 5 } }],
  createdAt: { type: Date, default: Date.now },
});

const Project = mongoose.model("Project", projectSchema);

const sampleProjects = [
  {
    title: "AI Resume Builder",
    description: "Generate ATS-friendly resumes using AI.",
    tags: ["AI", "React", "Node.js"],
    githubLink: "https://github.com/example/ai-resume-builder",
    liveDemoLink: "https://example.com/ai-resume-builder",
    authorUid: "user1",
    comments: [
      { userUid: "user2", username: "Alice", text: "Great project!" },
      { userUid: "user3", username: "Bob", text: "Very helpful, thanks!" },
    ],
    favorites: ["user2"],
    ratings: [{ userUid: "user2", rating: 5 }],
  },
  {
    title: "Weather App",
    description: "Check weather updates for any city.",
    tags: ["React", "API", "Node.js"],
    githubLink: "https://github.com/example/weather-app",
    liveDemoLink: "https://example.com/weather-app",
    authorUid: "user2",
    comments: [{ userUid: "user1", username: "Test User", text: "Nice UI!" }],
    favorites: [],
    ratings: [],
  },
  {
    title: "Todo List App",
    description: "Simple todo list with CRUD functionality.",
    tags: ["React", "MongoDB", "Node.js"],
    githubLink: "https://github.com/example/todo-list",
    liveDemoLink: "https://example.com/todo-list",
    authorUid: "user3",
    comments: [],
    favorites: ["user1"],
    ratings: [{ userUid: "user1", rating: 4 }],
  },
];

const seedDB = async () => {
  try {
    await Project.deleteMany({});
    await Project.insertMany(sampleProjects);
    console.log("Database seeded successfully ✅");
    mongoose.connection.close();
  } catch (err) {
    console.log("Error seeding database:", err);
  }
};

seedDB();
