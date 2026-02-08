import { Link, Route, Routes, NavLink } from "react-router-dom";
import Home from "./pages/Home.jsx";
import PostDetail from "./pages/PostDetail.jsx";
import Admin from "./pages/Admin.jsx";
import "./styles.css";

export default function App() {
  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>Tech Blog </h1>
          <p>CI/CD Pipeline</p>
        </div>
        <nav className="nav">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/admin">Admin</NavLink>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/posts/:postId" element={<PostDetail />} />
        <Route path="/admin" element={<Admin />} />
        <Route
          path="*"
          element={
            <div className="panel">
              <h2>Not Found</h2>
              <p>
                That page does not exist. Go back to <Link to="/">Home</Link>.
              </p>
            </div>
          }
        />
      </Routes>
    </div>
  );
}