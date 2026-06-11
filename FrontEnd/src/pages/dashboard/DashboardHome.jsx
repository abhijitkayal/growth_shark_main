import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function DashboardHome() {
  const [blogs, setBlogs] = useState([]);
  const [portfolios, setPortfolios] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_BACKEND_URL}/api/blogs`)
      .then((res) => setBlogs(res.data.blogs || []))
      .catch(() => setBlogs([]));

    axios
      .get(`${import.meta.env.VITE_BACKEND_URL}/api/portfolio`)
      .then((res) => setPortfolios(res.data.pages || []))
      .catch(() => setPortfolios([]));
  }, []);

  const recentBlogs = blogs.slice(0, 4);
  const recentPages = portfolios.slice(0, 4);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-bold">Recent Blogs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          {recentBlogs.map((b) => (
            <div key={b._id} className="bg-white rounded-lg shadow p-3">
              {b.image && (
                <img
                  src={b.image.startsWith("http") ? b.image : `${import.meta.env.VITE_BACKEND_URL}/${b.image.replace("\\", "/")}`}
                  alt={b.title}
                  className="w-full h-36 object-cover rounded-md mb-2"
                />
              )}
              <h3 className="font-semibold line-clamp-2">{b.title}</h3>
              <button className="mt-2 text-sm underline" onClick={() => navigate(`/blog/${b.permalink}`)}>
                View
              </button>
            </div>
          ))}
          {recentBlogs.length === 0 && <div className="text-sm text-muted">No blogs yet</div>}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold">Recent Portfolio</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          {recentPages.map((p) => (
            <div key={p._id} className="bg-white rounded-lg shadow p-3">
              {p.featuredImage && (
                <img src={p.featuredImage} alt={p.title || p.header || p.permalink} className="w-full h-36 object-cover rounded-md mb-2" />
              )}
              <h3 className="font-semibold line-clamp-2">{p.title || p.header || p.permalink}</h3>
              <button className="mt-2 text-sm underline" onClick={() => navigate(`/portfolio/${p.permalink}`)}>
                View
              </button>
            </div>
          ))}
          {recentPages.length === 0 && <div className="text-sm text-muted">No portfolio pages yet</div>}
        </div>
      </section>
    </div>
  );
}
