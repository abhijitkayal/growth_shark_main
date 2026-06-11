import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

export default function CreatePage() {
  const navigate = useNavigate();
  const { search } = useLocation();
  const queryParams = new URLSearchParams(search);
  const editId = queryParams.get("id"); // if present, we are editing

  const [form, setForm] = useState({
    metaTitle: "",
    metaDescription: "",
    permalink: "",
    featuredImage: "",
    title: "",
    description: "",
    sections: [],
  });

  const [saving, setSaving] = useState(false);
  const [uploadingFeatured, setUploadingFeatured] = useState(false);
  const [uploadingSectionIndex, setUploadingSectionIndex] = useState(null);

  // Load existing data when editing
  useEffect(() => {
    if (editId) {
      (async () => {
        try {
          // ✅ Fixed: use /id/:id route so Mongo ObjectId doesn't hit /:permalink
          const res = await axios.get(
            `${import.meta.env.VITE_BACKEND_URL}/api/portfolio/id/${editId}`
          );
          const data = res.data;
          setForm({
            metaTitle: data.metaTitle || "",
            metaDescription: data.metaDescription || "",
            permalink: data.permalink || "",
            featuredImage: data.featuredImage || "",
            title: data.title || "",
            description: data.description || "",
            sections: data.sections || [],
          });
        } catch (err) {
          console.error("Failed to load portfolio for edit", err);
          alert("Failed to load portfolio data for editing.");
        }
      })();
    }
  }, [editId]);

  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append("image", file);

    const res = await axios.post(
      `${import.meta.env.VITE_BACKEND_URL}/api/upload/image`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );

    return res.data.url;
  };

  const addSection = () => {
    setForm((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        { image: "", title: "", description: "" },
      ],
    }));
  };

  const removeSection = (index) => {
    setForm((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== index),
    }));
  };

  const updateSection = (index, field, value) => {
    setForm((prev) => {
      const updated = [...prev.sections];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, sections: updated };
    });
  };

  const savePage = async () => {
    if (!form.title.trim()) {
      alert("Page title is required.");
      return;
    }
    if (!form.permalink.trim()) {
      alert("Permalink is required.");
      return;
    }

    setSaving(true);
    try {
      if (editId) {
        // ✅ Fixed: PUT uses _id, backend now does findByIdAndUpdate
        await axios.put(
          `${import.meta.env.VITE_BACKEND_URL}/api/portfolio/${editId}`,
          form
        );
        alert("Page Updated Successfully");
      } else {
        await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/api/portfolio`,
          form
        );
        alert("Page Saved Successfully");
      }
      // After creating or updating a portfolio, redirect to the admin list view.
      navigate("/dashboard/show-portfolio");
    } catch (error) {
      console.error(error);
      alert("Failed to Save Page");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {editId ? "Edit Portfolio Page" : "Create New Portfolio"}
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              {editId
                ? "Update SEO settings, content, and sections."
                : "Manage SEO, content, and sections."}
            </p>
          </div>
          <button
            // Back button should return to the admin portfolio list view.
            onClick={() => navigate("/dashboard/show-portfolio")}
            className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 border border-slate-200 px-4 py-2 rounded-lg hover:bg-white transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
        </div>

        {/* SEO Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">SEO Settings</h2>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Meta Title</label>
              <input
                className="border border-slate-200 rounded-lg p-3 w-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="e.g. Our Work — Company Name"
                value={form.metaTitle}
                onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Permalink</label>
              <input
                className="border border-slate-200 rounded-lg p-3 w-full text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="e.g. brand-identity-project"
                value={form.permalink}
                onChange={(e) =>
                  setForm({
                    ...form,
                    permalink: e.target.value.toLowerCase().replace(/\s+/g, "-"),
                  })
                }
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Meta Description</label>
            <textarea
              className="border border-slate-200 rounded-lg p-3 w-full min-h-[100px] text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              placeholder="Brief summary for search engines (150–160 characters recommended)"
              value={form.metaDescription}
              onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
            />
          </div>
        </div>

        {/* Featured Image */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">Featured Image</h2>

          <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-slate-200 rounded-xl p-8 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-colors">
            {uploadingFeatured ? (
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Uploading...
              </div>
            ) : (
              <>
                <svg className="w-8 h-8 text-slate-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-sm text-slate-500">Click to upload featured image</span>
                <span className="text-xs text-slate-400 mt-1">PNG, JPG, WEBP supported</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                setUploadingFeatured(true);
                try {
                  const imageUrl = await uploadImage(file);
                  setForm((prev) => ({ ...prev, featuredImage: imageUrl }));
                } catch {
                  alert("Image upload failed.");
                } finally {
                  setUploadingFeatured(false);
                }
              }}
            />
          </label>

          {form.featuredImage && (
            <div className="mt-4 relative inline-block">
              <img
                src={form.featuredImage}
                alt="Preview"
                className="rounded-xl w-full max-w-md border border-slate-200 object-cover"
              />
              <button
                onClick={() => setForm((prev) => ({ ...prev, featuredImage: "" }))}
                className="absolute top-2 right-2 bg-white border border-slate-200 rounded-full p-1 hover:bg-red-50 hover:border-red-200 transition-colors shadow-sm"
                title="Remove image"
              >
                <svg className="w-4 h-4 text-slate-400 hover:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">Main Content</h2>

          <div className="mb-4">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Page Title</label>
            <input
              className="border border-slate-200 rounded-lg p-3 w-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g. Brand Identity for Acme Co."
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Main Description</label>
            <textarea
              className="border border-slate-200 rounded-lg p-3 w-full min-h-[180px] text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              placeholder="Describe this portfolio piece..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
        </div>

        {/* Sections */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-slate-800">Page Sections</h2>
              <p className="text-xs text-slate-400 mt-0.5">{form.sections.length} section{form.sections.length !== 1 ? "s" : ""}</p>
            </div>
            <button
              onClick={addSection}
              className="inline-flex items-center gap-2 bg-black text-white text-sm px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Section
            </button>
          </div>

          {form.sections.length === 0 && (
            <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl">
              <p className="text-slate-400 text-sm">No sections yet. Click "Add Section" to get started.</p>
            </div>
          )}

          {form.sections.map((section, index) => (
            <div
              key={index}
              className="border border-slate-200 rounded-xl p-5 mb-4 bg-slate-50"
            >
              {/* Section Header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-700">
                  Section {index + 1}
                </h3>
                <button
                  onClick={() => removeSection(index)}
                  className="inline-flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Remove
                </button>
              </div>

              {/* Section Image Upload */}
              <label className="flex items-center gap-3 border border-slate-200 bg-white rounded-lg p-3 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/20 transition-colors">
                {uploadingSectionIndex === index ? (
                  <div className="flex items-center gap-2 text-slate-500 text-sm">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Uploading...
                  </div>
                ) : (
                  <>
                    <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm text-slate-500">
                      {section.image ? "Replace section image" : "Upload section image"}
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    setUploadingSectionIndex(index);
                    try {
                      const imageUrl = await uploadImage(file);
                      updateSection(index, "image", imageUrl);
                    } catch {
                      alert("Image upload failed.");
                    } finally {
                      setUploadingSectionIndex(null);
                    }
                  }}
                />
              </label>

              {section.image && (
                <div className="mt-3 relative inline-block">
                  <img
                    src={section.image}
                    alt=""
                    className="rounded-lg max-w-xs border border-slate-200 object-cover"
                  />
                  <button
                    onClick={() => updateSection(index, "image", "")}
                    className="absolute top-2 right-2 bg-white border border-slate-200 rounded-full p-1 hover:bg-red-50 hover:border-red-200 transition-colors shadow-sm"
                    title="Remove image"
                  >
                    <svg className="w-3.5 h-3.5 text-slate-400 hover:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              )}

              <div className="mt-4">
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Section Title</label>
                <input
                  className="border border-slate-200 rounded-lg p-3 w-full text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Section heading..."
                  value={section.title}
                  onChange={(e) => updateSection(index, "title", e.target.value)}
                />
              </div>

              <div className="mt-4">
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Section Description</label>
                <textarea
                  className="border border-slate-200 rounded-lg p-3 w-full min-h-[130px] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                  placeholder="Section content..."
                  value={section.description}
                  onChange={(e) => updateSection(index, "description", e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Save / Cancel */}
        <div className="mt-6 flex items-center gap-4">
          <button
            onClick={savePage}
            disabled={saving}
            className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-medium transition-colors"
          >
            {saving ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                {editId ? "Updating..." : "Saving..."}
              </>
            ) : (
              editId ? "Update Page" : "Save Page"
            )}
          </button>

          <button
            // Cancel button should also return to the admin portfolio list view.
            onClick={() => navigate("/dashboard/show-portfolio")}
            className="text-sm text-slate-500 hover:text-slate-800 transition-colors"
          >
            Cancel
          </button>
        </div>

      </div>
    </div>
  );
}