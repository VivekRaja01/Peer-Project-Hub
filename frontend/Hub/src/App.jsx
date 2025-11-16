import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AiOutlineHeart,
  AiFillHeart,
  AiOutlineStar,
  AiFillStar,
  AiOutlineHome,
  AiOutlineUser,
  AiOutlineBarChart,
  AiOutlineStar as AiOutlineBookmark,
} from "react-icons/ai";
import { FiSearch, FiPlus } from "react-icons/fi"; // 🌟 Removed FiMoon & FiSun imports

// Smooth scrolling
document.documentElement.style.scrollBehavior = "smooth";

// LocalStorage helpers
const saveToLocal = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const getFromLocal = (key, defaultVal) => JSON.parse(localStorage.getItem(key)) || defaultVal;

export default function App() {
  // ---------- STATES ----------
  const [darkMode, setDarkMode] = useState(getFromLocal("darkMode", false));
  const [projects, setProjects] = useState(
    getFromLocal("projects", [
      {
        id: 1,
        title: "AI Resume Builder",
        description: "Generate ATS-friendly resumes using AI.",
        category: "AI/ML",
        tags: ["AI", "ML"],
        github: "https://github.com/example/resume",
        demo: "",
        liked: false,
        favorites: true,
        comments: [],
        rating: 4,
        user: "John Doe",
      },
      {
        id: 2,
        title: "Student Management System",
        description: "CRUD-based student admin system.",
        category: "Web Dev",
        tags: ["React", "NodeJS"],
        github: "https://github.com/example/student-management",
        demo: "",
        liked: false,
        favorites: false,
        comments: [],
        rating: 3,
        user: "Jane Smith",
      },
      {
        id: 3,
        title: "Real-Time Chat App",
        description: "Built with Socket.IO for real-time messaging.",
        category: "Full-Stack",
        tags: ["Socket.IO", "Express", "React"],
        github: "https://github.com/example/chat-app",
        demo: "",
        liked: false,
        favorites: false,
        comments: [],
        rating: 5,
        user: "Alex Lee",
      },
    ])
  );

  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showFullView, setShowFullView] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 6;
  const [sidebarPage, setSidebarPage] = useState("Home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [newProject, setNewProject] = useState({
    title: "",
    description: "",
    category: "",
    github: "",
    demo: "",
    tags: "",
    user: "",
  });

  const categories = [
    "All",
    "AI/ML",
    "Web Dev",
    "Full-Stack",
    "Mobile",
    "Cloud",
    "Data Science",
    "Cybersecurity",
    "IoT",
    "Game Dev",
    "DevOps",
    "Blockchain",
    "AR/VR",
    "Other",
  ];

  useEffect(() => {
    saveToLocal("projects", projects);
  }, [projects]);

  useEffect(() => {
    saveToLocal("darkMode", darkMode);
    if (darkMode) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [darkMode]);

  // ---------- FILTERS ----------
  const filteredProjects = projects.filter((p) => {
    const matchCategory = activeCategory === "All" || p.category === activeCategory;
    const matchSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase()) ||
      p.tags.join(" ").toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  const indexOfLastProject = currentPage * projectsPerPage;
  const indexOfFirstProject = indexOfLastProject - projectsPerPage;
  const currentProjects = filteredProjects.slice(indexOfFirstProject, indexOfLastProject);
  const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);

  // ---------- FUNCTIONS ----------
  const toggleLike = (id) =>
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, liked: !p.liked } : p)));

  const toggleFavorite = (id) =>
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, favorites: !p.favorites } : p)));

  const deleteProject = (id) => setProjects((prev) => prev.filter((p) => p.id !== id));

  const addProject = () => {
    if (!newProject.title || !newProject.description || !newProject.category || !newProject.user) return;

    setProjects((prev) => [
      ...prev,
      {
        id: Date.now(),
        ...newProject,
        tags: newProject.tags.split(",").map((t) => t.trim()),
        liked: false,
        favorites: false,
        comments: [],
        rating: 0,
      },
    ]);

    setNewProject({ title: "", description: "", category: "", github: "", demo: "", tags: "", user: "" });

    setShowModal(false);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const totalProjects = projects.length;
  const mostLiked = projects.filter((p) => p.liked).length;
  const mostUsedCategory =
    projects
      .map((p) => p.category)
      .sort((a, b) => projects.filter((p) => p.category === b).length - projects.filter((p) => p.category === a).length)[0] || "N/A";

  const users = [...new Set(projects.map((p) => p.user))];

  // ---------- UI ----------
  return (
    <div className={`flex min-h-screen ${darkMode ? "dark bg-gray-900 text-black" : "bg-gray-100 text-black"}`}>
      
      {/* MOBILE NAVBAR */}
      <div className="md:hidden fixed top-0 left-0 w-full flex justify-between items-center p-3 bg-white dark:bg-gray-800 z-50 shadow">
        <h2 className="text-xl font-bold">Projects 🚀</h2>

        <div className="flex items-center gap-3">

          {/* ❌ REMOVED MOBILE DARK MODE BUTTON */}

          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-md">
            <svg className="w-6 h-6 text-black dark:text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* SIDEBAR */}
      <AnimatePresence>
        {(mobileMenuOpen || window.innerWidth >= 768) && (
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed md:relative top-0 left-0 h-full w-64 bg-white dark:bg-gray-800 shadow-lg p-5 flex flex-col gap-6 z-50 text-black"
          >
            <h2 className="text-2xl font-bold hidden md:block">Menu</h2>

            <nav className="flex flex-col gap-3">
              <button
                className={`flex items-center gap-2 p-2 rounded-lg transition ${sidebarPage === "Home" ? "bg-indigo-500 text-white" : "hover:bg-indigo-500 hover:text-white"}`}
                onClick={() => {
                  setSidebarPage("Home");
                  if (window.innerWidth < 768) setMobileMenuOpen(false);
                }}
              >
                <AiOutlineHome /> Home
              </button>

              <button
                className={`flex items-center gap-2 p-2 rounded-lg transition ${sidebarPage === "Favorites" ? "bg-yellow-400 text-white" : "hover:bg-yellow-400 hover:text-white"}`}
                onClick={() => {
                  setSidebarPage("Favorites");
                  if (window.innerWidth < 768) setMobileMenuOpen(false);
                }}
              >
                <AiOutlineBookmark /> Favorites
              </button>

              <button
                className={`flex items-center gap-2 p-2 rounded-lg transition ${sidebarPage === "Analytics" ? "bg-green-500 text-white" : "hover:bg-green-500 hover:text-white"}`}
                onClick={() => {
                  setSidebarPage("Analytics");
                  if (window.innerWidth < 768) setMobileMenuOpen(false);
                }}
              >
                <AiOutlineBarChart /> Analytics
              </button>

              <button
                className={`flex items-center gap-2 p-2 rounded-lg transition ${sidebarPage === "Users" ? "bg-purple-500 text-white" : "hover:bg-purple-500 hover:text-white"}`}
                onClick={() => {
                  setSidebarPage("Users");
                  if (window.innerWidth < 768) setMobileMenuOpen(false);
                }}
              >
                <AiOutlineUser /> Users
              </button>

              {/* ❌ REMOVED SIDEBAR DARK MODE BUTTON */}

            </nav>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-5 mt-14 md:mt-0 overflow-y-auto">

        {/* HOME PAGE */}
        {sidebarPage === "Home" && (
          <>
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-3">
              <h1 className="text-4xl font-extrabold tracking-tight text-gray-700 dark:text-gray-300">
                Peer Project Hub ✨
              </h1>

              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold shadow-lg hover:shadow-2xl transition"
              >
                <FiPlus size={20} /> Add Project
              </motion.button>
            </header>

            {/* SEARCH */}
            <div className="relative w-full mb-4">
              <FiSearch className="absolute left-3 top-3 text-gray-500 dark:text-gray-300 text-xl" />
              <motion.input
                type="text"
                placeholder="Search projects..."
                className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white dark:bg-gray-700 border shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black dark:text-gray-200"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* CATEGORIES */}
            <div className="flex gap-3 overflow-x-auto pb-3">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setActiveCategory(cat);
                    setCurrentPage(1);
                  }}
                  className={`px-4 py-2 rounded-full whitespace-nowrap font-medium transition ${
                    activeCategory === cat
                      ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg"
                      : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* PROJECT LIST */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              <AnimatePresence>
                {currentProjects.map((p) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    whileHover={{ scale: 1.05 }}
                    className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-5 border border-gray-200 dark:border-gray-700 hover:shadow-2xl transition cursor-pointer"
                    onClick={() => setShowFullView(p)}
                  >
                    <h2 className="text-2xl font-bold">{p.title}</h2>
                    <p className="mt-2 text-gray-600 dark:text-gray-300 line-clamp-2">{p.description}</p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="px-3 py-1 bg-indigo-100 text-indigo-700 dark:bg-indigo-800 dark:text-indigo-200 text-sm rounded-full">{p.category}</span>
                      {p.tags.map((t) => (
                        <span key={t} className="px-3 py-1 bg-green-100 text-green-700 dark:bg-green-800 dark:text-green-200 text-sm rounded-full">{t}</span>
                      ))}
                    </div>

                    <div className="mt-4 flex justify-between items-center">
                      <motion.button
                        whileTap={{ scale: 0.8 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLike(p.id);
                        }}
                      >
                        {p.liked ? <AiFillHeart className="text-red-500 text-3xl" /> : <AiOutlineHeart className="text-gray-500 dark:text-gray-200 text-3xl" />}
                      </motion.button>

                      <motion.button
                        whileTap={{ scale: 0.8 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(p.id);
                        }}
                        className={`px-3 py-1 rounded-full font-medium ${p.favorites ? "bg-yellow-400 text-white" : "bg-gray-200 dark:bg-gray-700 text-black dark:text-gray-200"}`}
                      >
                        {p.favorites ? "Favorited" : "Favorite"}
                      </motion.button>
                    </div>

                    <div className="mt-2 flex">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span
                          key={n}
                          onClick={(e) => {
                            e.stopPropagation();
                            setProjects((prev) => prev.map((proj) => (proj.id === p.id ? { ...proj, rating: n } : proj)));
                          }}
                        >
                          {p.rating >= n ? <AiFillStar className="text-yellow-400" /> : <AiOutlineStar className="text-gray-400" />}
                        </span>
                      ))}
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteProject(p.id);
                      }}
                      className="absolute top-3 right-3 text-white bg-red-500 rounded-full px-2 py-1 text-sm hover:bg-red-600 transition"
                    >
                      Delete
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-3 mt-6">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    onClick={() => setCurrentPage(num)}
                    className={`px-3 py-1 rounded-full ${currentPage === num ? "bg-indigo-600 text-white" : "bg-gray-200 dark:bg-gray-700 text-black dark:text-gray-200"}`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        {/* FAVORITES PAGE */}
        {sidebarPage === "Favorites" && (
          <>
            <h1 className="text-3xl font-bold mb-5 text-gray-700 dark:text-gray-400">
              Favorite Projects ⭐
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {projects
                  .filter((p) => p.favorites)
                  .map((p) => (
                    <motion.div
                      key={p.id}
                      layout
                      initial={{ opacity: 0, scale: 0.88 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      whileHover={{ scale: 1.05 }}
                      className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-5 border border-gray-200 dark:border-gray-700 hover:shadow-2xl cursor-pointer"
                      onClick={() => setShowFullView(p)}
                    >
                      <h2 className="text-2xl font-bold">{p.title}</h2>
                      <p className="mt-2 text-gray-600 dark:text-gray-300 line-clamp-2">{p.description}</p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteProject(p.id);
                        }}
                        className="absolute top-3 right-3 text-white bg-red-500 rounded-full px-2 py-1 text-sm hover:bg-red-600 transition"
                      >
                        Delete
                      </button>
                    </motion.div>
                  ))}
              </AnimatePresence>

              {projects.filter((p) => p.favorites).length === 0 && <p className="text-gray-700 dark:text-gray-300">No favorites yet.</p>}
            </div>
          </>
        )}

        {/* ANALYTICS PAGE */}
        {sidebarPage === "Analytics" && (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold mb-3 text-gray-700 dark:text-gray-400">
              Analytics Dashboard 📊
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold">Total Projects</h2>
                <p className="text-2xl mt-2">{totalProjects}</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold">Most Liked</h2>
                <p className="text-2xl mt-2">{mostLiked}</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold">Top Category</h2>
                <p className="text-2xl mt-2">{mostUsedCategory}</p>
              </div>
            </div>
          </div>
        )}

        {/* USERS PAGE */}
        {sidebarPage === "Users" && (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold mb-3 text-gray-700 dark:text-gray-400">
              Users 👥
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {users.map((u) => (
                <div key={u} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                  <h2 className="text-xl font-semibold">{u}</h2>
                  <p className="mt-2">Projects: {projects.filter((p) => p.user === u).length}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ADD PROJECT MODAL */}
        <AnimatePresence>
          {showModal && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center p-4 z-50">
              <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.8 }} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-2xl w-full max-w-lg">
                <h2 className="text-2xl font-bold mb-4">Add New Project</h2>

                <input
                  type="text"
                  placeholder="Project Title"
                  className="w-full mb-3 px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-black dark:text-gray-200"
                  value={newProject.title}
                  onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                />

                <textarea
                  placeholder="Project Description"
                  rows="3"
                  className="w-full mb-3 px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-black dark:text-gray-200"
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                />

                <input
                  type="text"
                  placeholder="Author Name"
                  className="w-full mb-3 px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-black dark:text-gray-200"
                  value={newProject.user}
                  onChange={(e) => setNewProject({ ...newProject, user: e.target.value })}
                />

                <input
                  type="text"
                  placeholder="Tags (comma separated)"
                  className="w-full mb-3 px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-black dark:text-gray-200"
                  value={newProject.tags}
                  onChange={(e) => setNewProject({ ...newProject, tags: e.target.value })}
                />

                <select
                  className="w-full mb-3 px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 text-black dark:text-gray-200"
                  value={newProject.category}
                  onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                >
                  <option value="">Select Category</option>
                  {categories.slice(1).map((cat) => (
                    <option key={cat}>{cat}</option>
                  ))}
                </select>

                <div className="flex justify-end gap-3 mt-4">
                  <button className="px-4 py-2 bg-gray-300 dark:bg-gray-600 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>

                  <button className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:opacity-90" onClick={addProject}>
                    Add Project
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* TOAST */}
        <AnimatePresence>
          {showToast && (
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} className="fixed bottom-5 right-5 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg">
              Project added successfully!
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
