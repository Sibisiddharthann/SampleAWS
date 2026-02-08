import { useEffect, useState } from "react";
import { api, setAuthToken } from "../api";

const STORAGE_KEY = "blog_admin_token";

export default function Admin() {
  const [login, setLogin] = useState({ username: "admin", password: "admin123" });
  const [token, setToken] = useState(localStorage.getItem(STORAGE_KEY));
  const [form, setForm] = useState({ title: "", content: "", is_published: true });
  const [posts, setPosts] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [status, setStatus] = useState("Ready");

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  async function loadPosts() {
    const { data } = await api.get("/posts");
    setPosts(data);
  }

  useEffect(() => {
    loadPosts().catch(() => setStatus("Failed to load posts"));
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    try {
      const { data } = await api.post("/admin/login", login);
      setToken(data.access_token);
      localStorage.setItem(STORAGE_KEY, data.access_token);
      setStatus("Logged in as admin");
    } catch (err) {
      setStatus("Login failed");
    }
  }

  function handleLogout() {
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
    setAuthToken(null);
    setStatus("Logged out");
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      await api.post("/posts", form);
      setForm({ title: "", content: "", is_published: true });
      await loadPosts();
      setStatus("Post created");
    } catch (err) {
      setStatus("Create failed (are you logged in?)");
    }
  }

  async function handleDelete(postId) {
    try {
      await api.delete(`/posts/${postId}`);
      await loadPosts();
      setStatus("Post deleted");
    } catch (err) {
      setStatus("Delete failed");
    }
  }

  async function handleUpdate(e) {
    e.preventDefault();
    const selectedPost = posts.find((p) => p.id === selectedId);
    if (!selectedPost) return;
    try {
      await api.put(`/posts/${selectedPost.id}`, form);
      await loadPosts();
      setStatus("Post updated");
    } catch (err) {
      setStatus("Update failed");
    }
  }

  function startEdit() {
    const selectedPost = posts.find((p) => p.id === selectedId);
    if (!selectedPost) return;
    setForm({
      title: selectedPost.title,
      content: selectedPost.content,
      is_published: selectedPost.is_published,
    });
  }

  return (
    <section className="grid">
      <div className="panel">
        <h2>Admin Login</h2>
        <form onSubmit={handleLogin} className="stack">
          <input
            placeholder="Username"
            value={login.username}
            onChange={(e) => setLogin({ ...login, username: e.target.value })}
          />
          <input
            placeholder="Password"
            type="password"
            value={login.password}
            onChange={(e) => setLogin({ ...login, password: e.target.value })}
          />
          <button type="submit">Login</button>
        </form>
        {token ? (
          <button className="ghost" type="button" onClick={handleLogout}>
            Logout
          </button>
        ) : null}
        <p className="status">{status}</p>
      </div>

      <div className="panel">
        <h2>Posts</h2>
        <ul className="list">
          {posts.map((post) => (
            <li
              key={post.id}
              className={post.id === selectedId ? "active" : ""}
              onClick={() => setSelectedId(post.id)}
            >
              {post.title}
            </li>
          ))}
        </ul>
        {token && selectedId ? (
          <div className="admin-actions">
            <button onClick={startEdit}>Load Into Editor</button>
            <button onClick={() => handleDelete(selectedId)}>Delete</button>
          </div>
        ) : null}
      </div>

      <div className="panel">
        <h2>Editor</h2>
        <form onSubmit={handleSave} className="stack">
          <input
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <textarea
            placeholder="Content"
            rows={6}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />
          <label className="checkbox">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
            />
            Published
          </label>
          <div className="row">
            <button type="submit">Create</button>
            <button type="button" onClick={handleUpdate}>
              Update Selected
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}