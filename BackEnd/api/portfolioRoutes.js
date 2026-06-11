
import express from "express";

// NOTE: Linux/Render file system is case‑sensitive. The model file is named
// `Portfolio.js` (capital P). Using the wrong case causes `ERR_MODULE_NOT_FOUND`
// in production even though it works locally on Windows.
import Portfolio from "../models/portfolio.js";
import cloudinary from "../config/Cloudinary.js";

const router = express.Router();


router.post("/", async (req, res) => {
  try {
    
    const { featuredImage, image, ...rest } = req.body;

    let finalImage = featuredImage;

    // If a Base64 data URI is provided via the legacy `image` field, upload it.
    if (!finalImage && typeof image === "string" && image.startsWith("data:")) {
      const uploadResult = await cloudinary.uploader.upload(image, {
        folder: "portfolio",
      });
      finalImage = uploadResult.secure_url;
    }

    // Prevent duplicate permalinks
    if (rest.permalink) {
      const exists = await Portfolio.findOne({ permalink: rest.permalink });
      if (exists) return res.status(409).json({ success: false, message: "Permalink already in use" });
    }

    // Persist the page, storing the resolved URL in `featuredImage`.
    const page = await Portfolio.create({ ...rest, featuredImage: finalImage });
    res.status(201).json(page);
  } catch (error) {
    console.error("PORTFOLIO CREATE ERROR:", error);
    if (error && error.code === 11000) {
      return res.status(409).json({ success: false, message: "Permalink already in use" });
    }
    res.status(500).json({ error: error.message || error });
  }
});
router.get("/", async (req, res) => {
  try {
    const pages = await Portfolio.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      pages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Fetch portfolio by MongoDB _id (used by AddPortfolio edit flow)
router.get("/id/:id", async (req, res) => {
  try {
    const page = await Portfolio.findById(req.params.id);
    if (!page) return res.status(404).json({ success: false, message: "Page not found" });
    return res.status(200).json(page);
  } catch (error) {
    console.error("GET PORTFOLIO BY ID ERROR:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Update portfolio by ID
router.put("/:id", async (req, res) => {
  try {
    const { featuredImage, image, ...rest } = req.body;

    let finalImage = featuredImage;
    if (!finalImage && typeof image === "string" && image.startsWith("data:")) {
      const uploadResult = await cloudinary.uploader.upload(image, { folder: "portfolio" });
      finalImage = uploadResult.secure_url;
    }

    const updated = await Portfolio.findByIdAndUpdate(req.params.id, { ...rest, featuredImage: finalImage }, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: "Page not found" });
    return res.status(200).json({ success: true, page: updated });
  } catch (error) {
    console.error("UPDATE PORTFOLIO ERROR:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Delete portfolio by ID
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Portfolio.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Page not found" });
    return res.status(200).json({ success: true, message: "Page deleted" });
  } catch (error) {
    console.error("DELETE PORTFOLIO ERROR:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/:slug", async (req, res) => {
  try {
    const page = await Portfolio.findOne({
      permalink: req.params.slug,
    });

    res.json(page);
  } catch (error) {
    res.status(500).json(error);
  }
});
router.get("/portfolio/:permalink", async (req, res) => {
  try {
    const page = await Portfolio.findOne({
      permalink: req.params.permalink,
    });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Page not found",
      });
    }

    res.status(200).json({
      success: true,
      page,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;