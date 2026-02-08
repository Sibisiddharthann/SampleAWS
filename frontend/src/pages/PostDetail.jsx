import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";

export default function PostDetail() {
  const { postId } = useParams();
  const [post, setPost] = useState(null);
  const [status, setStatus] = useState("Loading...");

  useEffect(() => {
    api
      .get(`/posts/${postId}`)
      .then((res) => {
        setPost(res.data);
        setStatus("");
      })
      .catch(() => setStatus("Post not found."));
  }, [postId]);

  return (
    <section className="grid">
      <div className="panel">
        <h2>Post</h2>
        {post ? (
          <article>
            <h3>{post.title}</h3>
            <p className="meta">Published: {String(post.is_published)}</p>
            <p>{post.content}</p>
          </article>
        ) : (
          <p className="meta">{status}</p>
        )}
        <div className="admin-actions">
          <Link to="/">Back to Home</Link>
        </div>
      </div>
    </section>
  );
}