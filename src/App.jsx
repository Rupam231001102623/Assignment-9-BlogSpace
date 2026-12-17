
import { useEffect, useState } from "react";
import {
  Plus, Search, Edit, Trash2, X, BookOpen,
  Image, Video, FileText, Clock, User, Eye
} from "lucide-react";
import "./App.css";

const API = "blogs";

const sampleBlogs = [
  {
    id: "1",
    title: "The Importance of Technology",
    author: "Rupam",
    content:
      "Technology has become an essential part of modern life. It helps people communicate, learn, work and solve problems efficiently.",
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=900",
    video: "",
    createdAt: "2026-12-17",
  },
  {
    id: "2",
    title: "Benefits of Learning Programming",
    author: "Rupam",
    content:
      "Programming develops logical thinking and problem-solving skills. It allows students to create websites, applications, games and software.",
    image:
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=900",
    video: "",
    createdAt: "2026-12-17",
  },
];

function getBlogs() {
  const saved = localStorage.getItem("blogspace_blogs");

  if (saved === null) {
    localStorage.setItem(
      "blogspace_blogs",
      JSON.stringify(sampleBlogs)
    );
    return sampleBlogs;
  }

  return JSON.parse(saved);
}

function saveBlogs(blogs) {
  localStorage.setItem(
    "blogspace_blogs",
    JSON.stringify(blogs)
  );
}

const axios = {
  async get(url) {
    return { data: getBlogs() };
  },

  async post(url, blog) {
    const blogs = getBlogs();

    const newBlog = {
      ...blog,
      id: Date.now().toString(),
    };

    saveBlogs([...blogs, newBlog]);

    return { data: newBlog };
  },

  async put(url, blog) {
    const id = url.split("/").pop();

    const updatedBlog = { ...blog, id };

    const blogs = getBlogs().map((item) =>
      String(item.id) === id ? updatedBlog : item
    );

    saveBlogs(blogs);

    return { data: updatedBlog };
  },

  async delete(url) {
    const id = url.split("/").pop();

    const blogs = getBlogs().filter(
      (item) => String(item.id) !== id
    );

    saveBlogs(blogs);

    return { data: {} };
  },
}; 

function App() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    title: "",
    author: "",
    content: "",
    image: "",
    video: ""
  };

  const [form, setForm] = useState(emptyForm);

  const wordCount = form.content.trim()
    ? form.content.trim().split(/\s+/).length
    : 0;

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get(API);
      setBlogs(response.data);
    } catch (err) {
      setError("Unable to load blogs. Please check whether JSON Server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (blog) => {
    setForm({
      title: blog.title,
      author: blog.author,
      content: blog.content,
      image: blog.image || "",
      video: blog.video || ""
    });
    setEditingId(blog.id);
    setShowForm(true);
    setSelectedBlog(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "content") {
      const count = value.trim()
        ? value.trim().split(/\s+/).length
        : 0;

      if (count > 1000) return;
    }

    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.author.trim() || !form.content.trim()) {
      alert("Please fill in the title, author and content.");
      return;
    }

    if (wordCount > 1000) {
      alert("Blog content cannot exceed 1000 words.");
      return;
    }

    try {
      setError("");

      if (editingId) {
        await axios.put(`${API}/${editingId}`, {
          ...form,
          createdAt: blogs.find(b => b.id === editingId)?.createdAt
        });
      } else {
        await axios.post(API, {
          ...form,
          createdAt: new Date().toISOString().split("T")[0]
        });
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await fetchBlogs();
    } catch (err) {
      setError("Unable to save blog. Please try again.");
    }
  };

  const deleteBlog = async (id) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) return;

    try {
      setError("");
      await axios.delete(`${API}/${id}`);
      setSelectedBlog(null);
      await fetchBlogs();
    } catch (err) {
      setError("Unable to delete blog. Please try again.");
    }
  };

  const filteredBlogs = blogs.filter(blog => {
    const keyword = search.toLowerCase();

    return (
      blog.title.toLowerCase().includes(keyword) ||
      blog.author.toLowerCase().includes(keyword) ||
      blog.content.toLowerCase().includes(keyword)
    );
  });

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand">
          <div className="brand-icon"><BookOpen /></div>
          <span>BlogSpace</span>
        </div>
        <div className="nav-label">BLOG MANAGEMENT SYSTEM</div>
        <button className="add-btn" onClick={openAddForm}>
          <Plus size={18} /> Create Blog
        </button>
      </header>

      <main className="container">
        <section className="hero">
          <span className="eyebrow">YOUR PERSONAL PUBLISHING SPACE</span>
          <h1>Stories worth <span>sharing.</span></h1>
          <p>Create, manage and explore your thoughts in one place.</p>

          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search blogs by title, author or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button className="clear-btn" onClick={() => setSearch("")}>
                <X size={18} />
              </button>
            )}
          </div>
        </section>

        <section className="section-heading">
          <div>
            <span className="eyebrow">DISCOVER CONTENT</span>
            <h2>Latest Blogs</h2>
          </div>
          <span className="blog-count">{filteredBlogs.length} Posts</span>
        </section>

        {error && (
          <div className="error-message">
            {error}
            <button onClick={fetchBlogs}>Retry</button>
          </div>
        )}

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading blogs...</p>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={45} />
            <h3>{search ? "No matching blogs found" : "No blogs available"}</h3>
            <p>
              {search
                ? "Try searching with another keyword."
                : "Be the first to share a story!"}
            </p>
            {!search && (
              <button className="add-btn" onClick={openAddForm}>
                <Plus size={18} /> Create First Blog
              </button>
            )}
          </div>
        ) : (
          <div className="blog-grid">
            {filteredBlogs.map(blog => (
              <article className="blog-card" key={blog.id}>
                <div className="card-image">
                  {blog.image ? (
                    <img src={blog.image} alt={blog.title}
                      onError={(e) => { e.currentTarget.style.display = "none"; }} />
                  ) : (
                    <div className="image-placeholder"><BookOpen size={42} /></div>
                  )}
                  {blog.video && <span className="media-tag"><Video size={13} /> Video</span>}
                </div>

                <div className="card-content">
                  <span className="date-label">
                    <Clock size={13} /> {blog.createdAt || "Recently"}
                  </span>
                  <h3>{blog.title}</h3>
                  <p className="excerpt">
                    {blog.content.slice(0, 135)}
                    {blog.content.length > 135 ? "..." : ""}
                  </p>

                  <div className="card-footer">
                    <span className="author">
                      <User size={15} /> {blog.author}
                    </span>
                    <div className="card-actions">
                      <button title="View" onClick={() => setSelectedBlog(blog)}>
                        <Eye size={17} />
                      </button>
                      <button title="Edit" onClick={() => openEditForm(blog)}>
                        <Edit size={17} />
                      </button>
                      <button title="Delete" className="delete-action"
                        onClick={() => deleteBlog(blog.id)}>
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <span className="eyebrow">{editingId ? "UPDATE STORY" : "NEW STORY"}</span>
                <h2>{editingId ? "Edit Blog" : "Create a Blog"}</h2>
              </div>
              <button className="close-btn" onClick={() => setShowForm(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Blog Title *</label>
              <input name="title" value={form.title} onChange={handleChange}
                placeholder="Enter an interesting title" required />

              <label>Author Name *</label>
              <input name="author" value={form.author} onChange={handleChange}
                placeholder="Enter author name" required />

              <label>Blog Content *</label>
              <textarea name="content" value={form.content}
                onChange={handleChange} placeholder="Write your story here..."
                rows="7" required />
              <div className={`word-count ${wordCount >= 1000 ? "limit" : ""}`}>
                {wordCount}/1000 words
              </div>

              <label><Image size={15} /> Image URL (optional)</label>
              <input name="image" value={form.image} onChange={handleChange}
                placeholder="https://example.com/image.jpg" />

              <label><Video size={15} /> Video URL (optional)</label>
              <input name="video" value={form.video} onChange={handleChange}
                placeholder="YouTube or video URL" />

              <button className="submit-btn" type="submit">
                {editingId ? "Update Blog" : "Publish Blog"}
              </button>
            </form>
          </div>
        </div>
      )}

      {selectedBlog && (
        <div className="modal-overlay">
          <div className="modal view-modal">
            <div className="modal-header">
              <span className="eyebrow">BLOG DETAILS</span>
              <button className="close-btn" onClick={() => setSelectedBlog(null)}>
                <X />
              </button>
            </div>

            {selectedBlog.image && (
              <img className="detail-image" src={selectedBlog.image}
                alt={selectedBlog.title} />
            )}
            <h2>{selectedBlog.title}</h2>
            <div className="detail-meta">
              <span><User size={15} /> {selectedBlog.author}</span>
              <span><Clock size={15} /> {selectedBlog.createdAt}</span>
            </div>
            <p className="detail-content">{selectedBlog.content}</p>

            {selectedBlog.video && (
              <p className="video-link">
                <Video size={17} />
                <a href={selectedBlog.video} target="_blank" rel="noreferrer">
                  Watch attached video
                </a>
              </p>
            )}

            <div className="detail-actions">
              <button className="submit-btn"
                onClick={() => openEditForm(selectedBlog)}>
                <Edit size={17} /> Edit Blog
              </button>
              <button className="cancel-btn"
                onClick={() => deleteBlog(selectedBlog.id)}>
                <Trash2 size={17} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
