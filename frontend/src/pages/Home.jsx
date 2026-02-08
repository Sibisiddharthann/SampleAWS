import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState("Loading...");

  useEffect(() => {
    api
      .get("/posts")
      .then((res) => {
        setPosts(res.data);
        setStatus(res.data.length ? "" : "No posts yet.");
      })
      .catch(() => setStatus("Failed to load posts."));
  }, []);

  return (
    <section className="grid">
      <div className="panel">
        <h2>Posts</h2>
        {posts.length ? (
          <ul className="list">
            {posts.map((post) => (
              <li key={post.id}>
                <Link to={`/posts/${post.id}`}>{post.title}</Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="meta">{status}</p>
        )}
      </div>

      <div className="panel">
        <h2>Welcome</h2>
        <p>Pick a post to read it. Admins can create posts in the Admin page.</p>
      </div>
    </section>
  );
}