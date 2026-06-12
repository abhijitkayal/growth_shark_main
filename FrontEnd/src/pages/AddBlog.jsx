// import { useState } from "react";
// import ReactQuill from "react-quill";
// import axios from "axios";
// import "react-quill/dist/quill.snow.css";
// import { CKEditor } from "@ckeditor/ckeditor5-react";
// import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

// import { Quill } from "react-quill";
// import QuillBetterTable from "quill-better-table";
// import "react-quill/dist/quill.snow.css";
// import "quill-better-table/dist/quill-better-table.css";

// import "quill-better-table/dist/quill-better-table.css";

// Quill.register(
//   {
//     "modules/better-table": QuillBetterTable,
//   },
//   true
// );

// export default function AddBlog() {
//   const [form, setForm] = useState({
//     title: "",
//     content: "",
//     metaTitle: "",
//     metaDescription: "",
//     keywords: "",
//     permalink: "",
//     schema: "",
//   });

//   const [image, setImage] = useState(null);

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     const data = new FormData();

//     // ✅ append file FIRST (important in some cases)
//     if (image) {
//       data.append("image", image);
//     }

//     // ✅ append rest fields
//     Object.keys(form).forEach((key) => {
//       data.append(key, form[key]);
//     });

//     try {
//       await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/blogs/create`, data, {
//         headers: {
//           "Content-Type": "multipart/form-data",
//         },
//       });

//       alert("Blog Added");
//     } catch (err) {
//       console.log(err.response?.data || err.message);
//       console.log("he");
//     }
//   };
 

// // Register BEFORE component
// Quill.register({ "modules/better-table": QuillBetterTable }, true);

// const modules = {
//   toolbar: [
//     [{ header: [1, 2, 3, false] }],
//     ["bold", "italic", "underline"],
//     [{ list: "ordered" }, { list: "bullet" }],
//     ["link", "image"],
//     [{ table: "insert-table" }],   // ← adds insert table button
//     ["clean"],
//   ],
//   "better-table": {
//     operationMenu: {
//       items: {
//         unmergeCells: { text: "Unmerge cells" },
//       },
//     },
//   },
//   clipboard: {
//     matchVisual: false,   // ← THIS is what fixes pasted tables
//   },
//   keyboard: {
//     bindings: QuillBetterTable.keyboardBindings,
//   },
// };

// // In JSX:
// {/* <ReactQuill
//   theme="snow"
//   value={form.content}
//   onChange={(value) => setForm({ ...form, content: value })}
//   modules={modules}
// /> */}

//   return (
//     <div className="min-h-screen  py-10 px-4">
//       <div className="max-w-4xl mx-auto bg-white shadow-2xl rounded-2xl p-8">
//         <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">
//           Add Blog
//         </h2>

//         <form onSubmit={handleSubmit} className="space-y-6">
//           <input
//             placeholder="Title"
//             className="w-full border border-gray-300 rounded-lg p-3 focus:ouline-none focus:ring-2 focus:ring-blue-500"
//             onChange={(e) => setForm({ ...form, title: e.target.value })}
//           />

//           <input
//             type="file"
//             className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center bg-gray-50"
//             onChange={(e) => setImage(e.target.files[0])}
//           />
//           <div className="border border-gray-300 rounded-lg overflow-hidden shadow-sm">
//             <ReactQuill
//              theme="snow"
//               value={form.content}
//               onChange={(value) => setForm({ ...form, content: value })}
//                 modules={modules}
//             />
       
//           </div>
//           <div className="grid md:grid-cols-2 gap-4">
//             <input
//               placeholder="Meta Title"
//               className="w-full border border-gray-300 rounded-lg p-3 focus:ouline-none focus:ring-2 focus:ring-blue-500"
//               onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
//             />
//             <input
//               placeholder="Keywords"
//               className="w-full border border-gray-300 rounded-lg p-3 focus:ouline-none focus:ring-2 focus:ring-blue-500"
//               onChange={(e) => setForm({ ...form, keywords: e.target.value })}
//             />
//           </div>
//           <textarea
//             placeholder="Meta Description"
//             className="w-full border border-gray-300 rounded-lg p-3 focus:ouline-none focus:ring-2 focus:ring-blue-500"
//             onChange={(e) =>
//               setForm({
//                 ...form,
//                 metaDescription: e.target.value,
//               })
//             }
//           />

//           <input
//             placeholder="Permalink"
//             className="w-full border border-gray-300 rounded-lg p-3 focus:ouline-none focus:ring-2 focus:ring-blue-500"
//             onChange={(e) => setForm({ ...form, permalink: e.target.value })}
//           />

//           {/* <textarea
//             placeholder="Schema JSON"
//             className="w-full border border-gray-300 rounded-lg p-3 focus:ouline-none focus:ring-2 focus:ring-blue-500"
//             onChange={(e) => setForm({ ...form, schema: e.target.value })}
//           /> */}

//           <button
//             type="submit"
//             className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold py-3 rounded-lg shadow-lg hover:scale-[1.02] hover:shadow-xl transition-all duration-300"
//           >
//             Publish Blog
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// }


import { useState } from "react";
import axios from "axios";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

export default function AddBlog() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    content: "",
    metaTitle: "",
    metaDescription: "",
    keywords: "",
    permalink: "",
    schema: "",
  });

  const [image, setImage] = useState(null);

const handleSubmit = async (e) => {
  e.preventDefault();

  setLoading(true);

  const data = new FormData();

  if (image) data.append("image", image);

  Object.keys(form).forEach((key) => {
    data.append(key, form[key]);
  });

  try {
    await axios.post(
      `${import.meta.env.VITE_BACKEND_URL}/api/blogs/create`,
      data,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    alert("Blog Added");
  } catch (err) {
    console.log(err.response?.data || err.message);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-4xl mx-auto bg-white shadow-2xl rounded-2xl p-8">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">
          Add Blog
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            placeholder="Title"
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />

          <input
            type="file"
            className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center bg-gray-50"
            onChange={(e) => setImage(e.target.files[0])}
          />

          {/* CKEditor — handles table paste natively */}
          <div className="border border-gray-300 rounded-lg overflow-hidden shadow-sm">
            <CKEditor
  editor={ClassicEditor}
  config={{
    toolbar: [
      "heading", "|",
      "bold", "italic", "underline", "|",
      "bulletedList", "numberedList", "|",
      "insertTable", "|",
      "undo", "redo",
    ],
    table: {
      contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"],
    },
    heading: {
      options: [
        { model: "paragraph",  title: "Paragraph",  class: "ck-heading_paragraph" },
        { model: "heading1",   title: "Heading 1",  view: "h1", class: "ck-heading_heading1" },
        { model: "heading2",   title: "Heading 2",  view: "h2", class: "ck-heading_heading2" },
        { model: "heading3",   title: "Heading 3",  view: "h3", class: "ck-heading_heading3" },
      ],
    },
  }}
  data={form.content}
  onChange={(event, editor) => {
    setForm({ ...form, content: editor.getData() });
  }}
/>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <input
              placeholder="Meta Title"
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
            />
            <input
              placeholder="Keywords"
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              onChange={(e) => setForm({ ...form, keywords: e.target.value })}
            />
          </div>

          <textarea
            placeholder="Meta Description"
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
          />

          <input
            placeholder="Permalink"
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) => setForm({ ...form, permalink: e.target.value })}
          />

          <button
  type="submit"
  disabled={loading}
  className={`w-full text-white font-semibold py-3 rounded-lg shadow-lg transition-all duration-300 flex items-center justify-center gap-3
  ${
    loading
      ? "bg-gray-400 cursor-not-allowed"
      : "bg-gradient-to-r from-blue-500 to-indigo-600 hover:scale-[1.02] hover:shadow-xl"
  }`}
>
  {loading ? (
    <>
      <svg
        className="animate-spin h-5 w-5 text-white"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v8H4z"
        />
      </svg>

      Publishing...
    </>
  ) : (
    "Publish Blog"
  )}
</button>
        </form>
      </div>
    </div>
  );
}