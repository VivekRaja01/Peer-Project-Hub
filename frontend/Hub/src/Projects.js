import React, { useState, useEffect } from "react";
import axios from "axios";
import { AiFillStar, AiOutlineStar, AiOutlineHeart, AiFillHeart } from "react-icons/ai";

const API_URL = "http://localhost:5000";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [commentText, setCommentText] = useState({}); // store comments per project

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    const res = await axios.get(`${API_URL}/projects`);
    setProjects(res.data);
  };

  const toggleFavorite = async (id) => {
    await axios.post(`${API_URL}/projects/${id}/favorite`);
    fetchProjects();
  };

  const rateProject = async (id, rating) => {
    await axios.post(`${API_URL}/projects/${id}/rate`, { rating });
    fetchProjects();
  };

  const addComment = async (id) => {
    if (!commentText[id]) return;
    await axios.post(`${API_URL}/projects/${id}/comments`, { text: commentText[id] });
    setCommentText({ ...commentText, [id]: "" });
    fetchProjects();
  };

  const getAverageRating = (ratings) => {
    if (ratings.length === 0) return 0;
    const total = ratings.reduce((acc, r) => acc + r.rating, 0);
    return (total / ratings.length).toFixed(1);
  };

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6 text-center">Peer Project Hub</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((proj) => (
          <div key={proj._id} className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4 flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-semibold mb-2">{proj.title}</h2>
              <p className="text-gray-700 dark:text-gray-200 mb-2">{proj.description}</p>
              <div className="mb-2">
                {proj.tags.map((tag, idx) => (
                  <span key={idx} className="text-sm bg-blue-200 dark:bg-blue-600 text-blue-800 dark:text-white px-2 py-1 rounded mr-2">{tag}</span>
                ))}
              </div>
              <div className="flex items-center mb-2">
                <a href={proj.githubLink} target="_blank" rel="noreferrer" className="text-blue-600 mr-4">GitHub</a>
                {proj.liveDemoLink && <a href={proj.liveDemoLink} target="_blank" rel="noreferrer" className="text-green-600">Live Demo</a>}
              </div>
              <div className="flex items-center mb-2">
                <span className="flex items-center">
                  {[1,2,3,4,5].map((i) =>
                    i <= getAverageRating(proj.ratings) ? 
                      <AiFillStar key={i} className="text-yellow-400 mr-1 cursor-pointer" onClick={() => rateProject(proj._id, i)}/> :
                      <AiOutlineStar key={i} className="text-gray-400 mr-1 cursor-pointer" onClick={() => rateProject(proj._id, i)}/>
                  )}
                  <span className="ml-2 text-sm text-gray-600 dark:text-gray-300">({proj.ratings.length})</span>
                </span>
                <button className="ml-auto" onClick={() => toggleFavorite(proj._id)}>
                  {proj.favorites.includes("testuser") ? <AiFillHeart className="text-red-500 text-xl"/> : <AiOutlineHeart className="text-gray-500 text-xl"/>}
                  <span className="ml-1 text-sm">{proj.favorites.length}</span>
                </button>
              </div>
            </div>

            <div className="mt-2">
              <h3 className="font-semibold mb-1 text-gray-800 dark:text-gray-200">Comments</h3>
              <div className="mb-2 max-h-32 overflow-y-auto">
                {proj.comments.map((c) => (
                  <p key={c._id} className="text-gray-700 dark:text-gray-300 text-sm"><span className="font-semibold">{c.username}:</span> {c.text}</p>
                ))}
              </div>
              <div className="flex">
                <input
                  type="text"
                  value={commentText[proj._id] || ""}
                  onChange={(e) => setCommentText({ ...commentText, [proj._id]: e.target.value })}
                  placeholder="Add a comment..."
                  className="flex-1 border rounded-l px-2 py-1 focus:outline-none"
                />
                <button
                  onClick={() => addComment(proj._id)}
                  className="bg-blue-600 text-white px-4 rounded-r hover:bg-blue-700"
                >
                  Post
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Projects;
