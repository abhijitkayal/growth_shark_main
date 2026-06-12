// import { useEffect, useState } from "react";
// import axios from "axios";
// import { useParams } from "react-router-dom";
// import { Helmet } from "react-helmet-async";

// export default function BlogDetails() {
//   const { permalink } = useParams();

//   const [blog, setBlog] = useState(null);

//   useEffect(() => {
//     if (!permalink) return;

//     axios
//       .get(
//         `${import.meta.env.VITE_BACKEND_URL}/api/blogs/permalink/${permalink}`
//       )
//       .then((res) => {
//         setBlog(res.data.blog);
//       })
//       .catch((err) => {
//         console.log(
//           "API ERROR:",
//           err.response?.data || err.message
//         );
//       });
//   }, [permalink]);

//   if (!blog) {
//     return (
//       <div className="flex justify-center items-center min-h-screen">
//         Loading...
//       </div>
//     );
//   }

//   const baseUrl = import.meta.env.VITE_BASE_URL || (typeof window !== "undefined" ? window.location.origin : "");
//   const canonical = baseUrl ? `${baseUrl}/blog/${blog.permalink || permalink}` : `/blog/${blog.permalink || permalink}`;
//   const keywords = blog.keywords
//     ? Array.isArray(blog.keywords)
//       ? blog.keywords.join(", ")
//       : blog.keywords
//     : undefined;

//   return (
//     <div className="max-w-4xl mx-auto px-4 py-10 mt-40">
//       <Helmet>
//         <title>{blog.metaTitle || blog.title}</title>
//         <meta name="description" content={blog.metaDescription || blog.excerpt || ""} />
//         {keywords && <meta name="keywords" content={keywords} />}
//         <link rel="canonical" href={canonical} />
//       </Helmet>
//       {blog.image && (() => {
//         // blog.image may already be a full URL (Cloudinary secure_url) or a relative path.
//         let imageUrl = blog.image;
//         if (typeof imageUrl === "string") imageUrl = imageUrl.replace(/\\/g, "/");
//         const isAbsolute = /^https?:\/\//i.test(imageUrl) || imageUrl.startsWith("data:");
//         if (!isAbsolute) {
//           const backend = import.meta.env.VITE_BACKEND_URL || (typeof window !== "undefined" ? window.location.origin : "");
//           imageUrl = backend.replace(/\/$/, "") + "/" + imageUrl.replace(/^\//, "");
//         }

//         return (
//           <img
//             src={imageUrl}
//             alt={blog.title}
//             className="w-full h-[400px] object-cover rounded-xl"
//           />
//         );
//       })()}

//       <h1 className="text-4xl font-bold mt-8 mb-6">
//         {blog.title}
//       </h1>

//       <div
//         className="prose prose-lg max-w-none"
//         dangerouslySetInnerHTML={{
//           __html: blog.content,
//         }}
//       />
//     </div>
//   );
// }


import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";

export default function BlogDetails() {
  const { permalink } = useParams();
  const [blog, setBlog] = useState(null);
  const [headings, setHeadings] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const contentRef = useRef(null);
  const headingRefsMap = useRef([]);

  useEffect(() => {
    if (!permalink) return;
    axios
      .get(`${import.meta.env.VITE_BACKEND_URL}/api/blogs/permalink/${permalink}`)
      .then((res) => setBlog(res.data.blog))
      .catch((err) => console.log("API ERROR:", err.response?.data || err.message));
  }, [permalink]);

  // ── Collect h2 DOM nodes after content renders ──
  useEffect(() => {
    if (!blog?.content || !contentRef.current) return;

    const h2Elements = Array.from(contentRef.current.querySelectorAll("h2"));
    headingRefsMap.current = h2Elements;
    setHeadings(h2Elements.map((el) => el.textContent.trim()));
  }, [blog]);

  // ── Highlight active heading on scroll ──
  useEffect(() => {
    if (!headingRefsMap.current.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = headingRefsMap.current.indexOf(entry.target);
            if (index !== -1) setActiveIndex(index);
          }
        });
      },
      { rootMargin: "0px 0px -70% 0px", threshold: 0 }
    );

    headingRefsMap.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  const scrollToHeading = (index) => {
    const el = headingRefsMap.current[index];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!blog) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        Loading...
      </div>
    );
  }

  const baseUrl = import.meta.env.VITE_BASE_URL || window.location.origin;
  const canonical = `${baseUrl}/blog/${blog.permalink || permalink}`;
  const keywords = blog.keywords
    ? Array.isArray(blog.keywords)
      ? blog.keywords.join(", ")
      : blog.keywords
    : undefined;

  let imageUrl = blog.image;
  if (imageUrl) {
    imageUrl = imageUrl.replace(/\\/g, "/");
    if (!/^https?:\/\//i.test(imageUrl) && !imageUrl.startsWith("data:")) {
      const backend = import.meta.env.VITE_BACKEND_URL || window.location.origin;
      imageUrl = backend.replace(/\/$/, "") + "/" + imageUrl.replace(/^\//, "");
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 mt-40">
      <Helmet>
        <title>{blog.metaTitle || blog.title}</title>
        <meta name="description" content={blog.metaDescription || blog.excerpt || ""} />
        {keywords && <meta name="keywords" content={keywords} />}
        <link rel="canonical" href={canonical} />
      </Helmet>
    <h1 className="text-4xl font-bold mt-8 mb-6 flex justify-center items-center">{blog.title}</h1>
      {imageUrl && (
        <img
          src={imageUrl}
          alt={blog.title}
          className="w-full h-[400px] object-cover rounded-xl"
        />
      )}

      

      <div className="flex gap-10 items-start">

        {/* ── TOC Sidebar ── */}
        {headings.length > 0 && (
          <aside className="hidden lg:block w-60 shrink-0 sticky top-24 self-start">
            <p className="text-xs font-semibold uppercase tracking-widest text-black mb-3">
              On this page
            </p>
            <nav className="flex flex-col gap-1">
              {headings.map((text, index) => (
                <button
                  key={index}
                  onClick={() => scrollToHeading(index)}
                  className={`
                    text-left text-sm px-3 py-1.5 rounded-md transition-all duration-150
                    border-l-2 cursor-pointer bg-transparent border-none outline-none
                    ${
                      activeIndex === index
                        ? "border-blue-500 bg-blue-50 underline text-blue-700 font-medium"
                        : "border-transparent text-gray-800 underline hover:text-gray-900 hover:bg-gray-100"
                    }
                  `}
                >
                  {text}
                </button>
              ))}
            </nav>
          </aside>
        )}

        {/* ── Blog Content ── */}
        <div
          ref={contentRef}
          className="
            flex-1 min-w-0
            prose prose-lg max-w-none
            prose-headings:font-bold prose-headings:text-gray-900
            prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl
            prose-p:text-gray-700 prose-p:leading-relaxed
            prose-strong:font-bold prose-strong:text-gray-900
            prose-em:italic
            prose-ul:list-disc prose-ul:pl-6
            prose-ol:list-decimal prose-ol:pl-6
            prose-li:text-gray-700 prose-li:my-1
            prose-a:text-blue-600 prose-a:underline hover:prose-a:text-blue-800
            prose-table:w-full prose-table:border-collapse
            prose-thead:bg-gray-100
            prose-th:border prose-th:border-gray-300 prose-th:px-4 prose-th:py-2 prose-th:text-left prose-th:font-semibold
            prose-td:border prose-td:border-gray-300 prose-td:px-4 prose-td:py-2
            prose-tr:even:bg-gray-50
            prose-blockquote:border-l-4 prose-blockquote:border-blue-500 prose-blockquote:pl-4 prose-blockquote:italic
            prose-code:bg-gray-100 prose-code:px-1 prose-code:rounded prose-code:text-sm
            prose-pre:bg-gray-900 prose-pre:text-white prose-pre:rounded-lg prose-pre:p-4
            prose-img:rounded-lg prose-img:shadow-md
          "
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />
      </div>
    </div>
  );
}