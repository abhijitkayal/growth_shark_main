import { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";

export default function BlogDetails() {
  const { permalink } = useParams();

  const [blog, setBlog] = useState(null);

  useEffect(() => {
    if (!permalink) return;

    axios
      .get(
        `${import.meta.env.VITE_BACKEND_URL}/api/blogs/permalink/${permalink}`
      )
      .then((res) => {
        setBlog(res.data.blog);
      })
      .catch((err) => {
        console.log(
          "API ERROR:",
          err.response?.data || err.message
        );
      });
  }, [permalink]);

  if (!blog) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        Loading...
      </div>
    );
  }

  const baseUrl = import.meta.env.VITE_BASE_URL || (typeof window !== "undefined" ? window.location.origin : "");
  const canonical = baseUrl ? `${baseUrl}/blog/${blog.permalink || permalink}` : `/blog/${blog.permalink || permalink}`;
  const keywords = blog.keywords
    ? Array.isArray(blog.keywords)
      ? blog.keywords.join(", ")
      : blog.keywords
    : undefined;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 mt-40">
      <Helmet>
        <title>{blog.metaTitle || blog.title}</title>
        <meta name="description" content={blog.metaDescription || blog.excerpt || ""} />
        {keywords && <meta name="keywords" content={keywords} />}
        <link rel="canonical" href={canonical} />
      </Helmet>
      {blog.image && (() => {
        // blog.image may already be a full URL (Cloudinary secure_url) or a relative path.
        let imageUrl = blog.image;
        if (typeof imageUrl === "string") imageUrl = imageUrl.replace(/\\/g, "/");
        const isAbsolute = /^https?:\/\//i.test(imageUrl) || imageUrl.startsWith("data:");
        if (!isAbsolute) {
          const backend = import.meta.env.VITE_BACKEND_URL || (typeof window !== "undefined" ? window.location.origin : "");
          imageUrl = backend.replace(/\/$/, "") + "/" + imageUrl.replace(/^\//, "");
        }

        return (
          <img
            src={imageUrl}
            alt={blog.title}
            className="w-full h-[400px] object-cover rounded-xl"
          />
        );
      })()}

      <h1 className="text-4xl font-bold mt-8 mb-6">
        {blog.title}
      </h1>

      <div
        className="prose prose-lg max-w-none"
        dangerouslySetInnerHTML={{
          __html: blog.content,
        }}
      />
    </div>
  );
}