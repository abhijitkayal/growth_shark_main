import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

export default function ShowPortfolio() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/portfolio`
      );
      setPages(res.data.pages || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this portfolio item?")) return;
    setDeletingId(id);
    try {
      await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/portfolio/${id}`);
      // Refresh the list to reflect the deletion accurately, avoiding stale UI state.
      fetchPages();
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete portfolio item.");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex items-center gap-3 text-slate-500">
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          Loading portfolio...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Portfolio</h1>
            <p className="text-slate-500 text-sm mt-1">
              {pages.length} {pages.length === 1 ? "entry" : "entries"} total
            </p>
          </div>
          <button
            onClick={() => navigate("/dashboard/portfolio")}
            className="inline-flex items-center gap-2 bg-black text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add New
          </button>
        </div>

        {/* Table */}
        {pages.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 flex flex-col items-center justify-center py-24 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0120 9.414V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-slate-700 font-medium">No portfolio entries yet</p>
            <p className="text-slate-400 text-sm mt-1">Click "Add New" to create your first one.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-4 w-16">
                      #
                    </th>
                    <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-4 py-4 w-20">
                      Image
                    </th>
                    <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-4 py-4">
                      Title
                    </th>
                    <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-4 py-4 hidden md:table-cell">
                      Permalink
                    </th>
                    <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-4 py-4 hidden lg:table-cell">
                      Sections
                    </th>
                    <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-4 py-4 hidden lg:table-cell">
                      Meta Title
                    </th>
                    <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-4">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pages.map((page, index) => (
                    <tr
                      key={page._id}
                      className="hover:bg-slate-50 transition-colors group"
                    >
                      {/* Index */}
                      <td className="px-6 py-4 text-slate-400 font-mono text-xs">
                        {String(index + 1).padStart(2, "0")}
                      </td>

                      {/* Thumbnail */}
                      <td className="px-4 py-4">
                        {page.featuredImage ? (
                          <img
                            src={page.featuredImage}
                            alt={page.title}
                            className="w-12 h-12 rounded-lg object-cover border border-slate-200"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center">
                            <svg className="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                      </td>

                      {/* Title */}
                      <td className="px-4 py-4">
                        <Link
                          to={`/portfolio/${page.permalink}`}
                          className="font-medium text-slate-900 hover:text-indigo-600 transition-colors line-clamp-1"
                        >
                          {page.title || <span className="text-slate-400 italic">Untitled</span>}
                        </Link>
                        {/* Permalink shown on mobile below title */}
                        <p className="text-xs text-slate-400 mt-0.5 md:hidden">/{page.permalink}</p>
                      </td>

                      {/* Permalink */}
                      <td className="px-4 py-4 hidden md:table-cell">
                        <span className="inline-flex items-center gap-1 text-slate-500 font-mono text-xs bg-slate-100 px-2 py-1 rounded-md">
                          /{page.permalink}
                        </span>
                      </td>

                      {/* Sections count */}
                      <td className="px-4 py-4 hidden lg:table-cell">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-indigo-50 text-indigo-600 text-xs font-semibold">
                          {page.sections?.length || 0}
                        </span>
                      </td>

                      {/* Meta Title */}
                      <td className="px-4 py-4 hidden lg:table-cell">
                        <span className="text-slate-500 line-clamp-1 max-w-[200px] block">
                          {page.metaTitle || <span className="text-slate-300 italic">—</span>}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {/* View */}
                          <Link
                            to={`/portfolio/${page.permalink}`}
                            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                            title="View"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </Link>

                          {/* Edit */}
                          <button
                            // Fixed: navigate to the correct dashboard route for editing portfolio items.
                            // The AddPortfolio component is rendered at "/dashboard/portfolio".
                            // Append the query parameter with the item ID for edit mode.
                            onClick={() => navigate(`/dashboard/portfolio?id=${page._id}`)}
                            className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                            title="Edit"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDelete(page._id)}
                            disabled={deletingId === page._id}
                            className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Delete"
                          >
                            {deletingId === page._id ? (
                              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                              </svg>
                            ) : (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="border-t border-slate-100 px-6 py-3 bg-slate-50 flex items-center justify-between">
              <p className="text-xs text-slate-400">
                Showing {pages.length} {pages.length === 1 ? "entry" : "entries"}
              </p>
              <p className="text-xs text-slate-400">
                Click a title to preview · Edit icon to modify
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}