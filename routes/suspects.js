const express = require("express");
const axios = require("axios");
const auth = require("../middleware/auth");
const multer = require("multer");
const FormData = require("form-data");

const router = express.Router();

// Multer config (store file in memory)
const upload = multer({ storage: multer.memoryStorage() });

/**
 * GET /api/suspects
 * List suspects
 */
router.get("/suspects", auth, async (req, res) => {
  try {
    const response = await axios.get(
      "https://face-surveillance-api-1070763031462.asia-south1.run.app/list_suspects"
    );

    res.status(200).json(response.data);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch suspects",
    });
  }
});

/**
 * POST /api/suspects/delete
 * Delete suspect
 */
router.post("/suspects/delete", auth, async (req, res) => {
  try {
    const { person_name } = req.body;

    if (!person_name) {
      return res.status(400).json({ message: "person_name is required" });
    }

    const form = new URLSearchParams();
    form.append("person_name", person_name);

    const response = await axios.post(
      "https://face-surveillance-api-1070763031462.asia-south1.run.app/delete_suspect",
      form.toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Accept": "application/json",
        },
      }
    );

    res.status(response.status).json(response.data);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete suspect",
      error: error.response?.data || error.message,
    });
  }
});

/**
 * POST /api/suspects/add
 * Add suspect (image upload)
 */
router.post(
  "/suspects/add",
  auth,
  upload.single("file"), // 👈 file field
  async (req, res) => {
    try {
      const { person_name } = req.body;
      const file = req.file;

      if (!person_name || !file) {
        return res.status(400).json({
          message: "person_name and file are required",
        });
      }

      // Build multipart form
      const formData = new FormData();
      formData.append("person_name", person_name);
      formData.append("file", file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype,
      });

      const response = await axios.post(
        "https://face-surveillance-api-1070763031462.asia-south1.run.app/add_suspect",
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            Accept: "application/json",
          },
        }
      );

      // Return response AS-IS
      res.status(response.status).json(response.data);

    } catch (error) {
      console.error("Error adding suspect:", error.response?.data || error.message);

      res.status(500).json({
        success: false,
        message: "Failed to add suspect",
        error: error.response?.data || error.message,
      });
    }
  }
);

/**
 * POST /api/suspects/recognize
 * Recognize suspect from image
 */
router.post(
  "/suspects/recognize",
  auth,
  upload.single("file"), // 👈 only file field
  async (req, res) => {
    try {
      const file = req.file;

      if (!file) {
        return res.status(400).json({
          message: "file is required",
        });
      }

      // Build multipart form
      const formData = new FormData();
      formData.append("file", file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype,
      });

      const response = await axios.post(
        "https://face-surveillance-api-1070763031462.asia-south1.run.app/recognize",
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            Accept: "application/json",
          },
        }
      );

      // Return response AS-IS
      res.status(response.status).json(response.data);

    } catch (error) {
      console.error(
        "Error recognizing suspect:",
        error.response?.data || error.message
      );

      res.status(500).json({
        success: false,
        message: "Failed to recognize suspect",
        error: error.response?.data || error.message,
      });
    }
  }
);


module.exports = router;
