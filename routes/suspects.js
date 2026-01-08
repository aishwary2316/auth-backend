const express = require("express");
const axios = require("axios");
const auth = require("../middleware/auth");
const multer = require("multer");
const FormData = require("form-data");
const logAction = require("../utils/logger");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

/**
 * GET /api/suspects
 */
router.get("/suspects", auth, async (req, res) => {
  try {
    const response = await axios.get(
      "https://face-surveillance-api-1070763031462.asia-south1.run.app/list_suspects"
    );

    await logAction({
      user: req.user,
      method: req.method,
      endpoint: req.originalUrl,
      statusCode: 200,
      success: true,
      message: "Fetched suspects list"
    });

    res.status(200).json(response.data);

  } catch (error) {
    await logAction({
      user: req.user,
      method: req.method,
      endpoint: req.originalUrl,
      statusCode: 500,
      success: false,
      message: "Failed to fetch suspects"
    });

    res.status(500).json({
      success: false,
      message: "Failed to fetch suspects",
    });
  }
});

/**
 * POST /api/suspects/delete
 */
router.post("/suspects/delete", auth, async (req, res) => {
  try {
    const { person_name } = req.body;

    if (!person_name) {
      await logAction({
        user: req.user,
        method: req.method,
        endpoint: req.originalUrl,
        statusCode: 400,
        success: false,
        message: "person_name missing"
      });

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
          Accept: "application/json",
        },
      }
    );

    await logAction({
      user: req.user,
      method: req.method,
      endpoint: req.originalUrl,
      statusCode: response.status,
      success: true,
      message: `Deleted suspect: ${person_name}`
    });

    res.status(response.status).json(response.data);

  } catch (error) {
    await logAction({
      user: req.user,
      method: req.method,
      endpoint: req.originalUrl,
      statusCode: 500,
      success: false,
      message: "Failed to delete suspect"
    });

    res.status(500).json({
      success: false,
      message: "Failed to delete suspect",
      error: error.response?.data || error.message,
    });
  }
});

/**
 * POST /api/suspects/add
 */
router.post(
  "/suspects/add",
  auth,
  upload.single("file"),
  async (req, res) => {
    try {
      const { person_name } = req.body;
      const file = req.file;

      if (!person_name || !file) {
        await logAction({
          user: req.user,
          method: req.method,
          endpoint: req.originalUrl,
          statusCode: 400,
          success: false,
          message: "person_name or file missing"
        });

        return res.status(400).json({
          message: "person_name and file are required",
        });
      }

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

      await logAction({
        user: req.user,
        method: req.method,
        endpoint: req.originalUrl,
        statusCode: response.status,
        success: true,
        message: `Added suspect: ${person_name}`
      });

      res.status(response.status).json(response.data);

    } catch (error) {
      await logAction({
        user: req.user,
        method: req.method,
        endpoint: req.originalUrl,
        statusCode: 500,
        success: false,
        message: "Failed to add suspect"
      });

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
 */
router.post(
  "/suspects/recognize",
  auth,
  upload.single("file"),
  async (req, res) => {
    try {
      const file = req.file;

      if (!file) {
        await logAction({
          user: req.user,
          method: req.method,
          endpoint: req.originalUrl,
          statusCode: 400,
          success: false,
          message: "file missing"
        });

        return res.status(400).json({ message: "file is required" });
      }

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

      await logAction({
        user: req.user,
        method: req.method,
        endpoint: req.originalUrl,
        statusCode: response.status,
        success: true,
        message: "Recognized suspect from image"
      });

      res.status(response.status).json(response.data);

    } catch (error) {
      await logAction({
        user: req.user,
        method: req.method,
        endpoint: req.originalUrl,
        statusCode: 500,
        success: false,
        message: "Failed to recognize suspect"
      });

      res.status(500).json({
        success: false,
        message: "Failed to recognize suspect",
        error: error.response?.data || error.message,
      });
    }
  }
);

module.exports = router;
