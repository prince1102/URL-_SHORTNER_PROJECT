// ===== Controllers/url.js =====
// Backend logic: URL short aur redirect
// Har line ke liye Hinglish comment

import { Url } from "../Models/Url.js"; // URL model import
import shortid from "shortid"; // Short code generate ke liye

// Custom code validation function
const isValidCustomCode = (code) => /^[A-Za-z0-9_-]{3,30}$/.test(code);

// ===== POST /shorten =====
export const urlShort = async (req, res) => {
  try {
    let { longUrl, customCode } = req.body; // Form se data
    longUrl = (longUrl || "").trim(); // Extra spaces remove

    if (!longUrl)
      // Agar URL empty hai
      return res.render("server", {
        shortUrl: null,
        error: "⚠️ Please enter a URL.",
        info: null,
      });

    // Agar http/https missing hai to add kar do
    if (!/^https?:\/\//i.test(longUrl)) longUrl = "http://" + longUrl;

    // ===== Check duplicate =====
    let existing = await Url.findOne({ longUrl }); // DB me check
    if (existing) {
      existing.clicks += 1; // clicks increment
      await existing.save(); // Save

      const shortUrl = `${req.protocol}://${req.get("host")}/${
        existing.shortCode
      }`; // Short URL
      const daysLeft = Math.ceil(
        (new Date(existing.expiresAt) - new Date()) / (1000 * 60 * 60 * 24)
      ); // Expiry days

      return res.render("server", {
        shortUrl,
        error: null,
        info: { clicks: existing.clicks, daysLeft },
      });
    }

    // ===== Custom code =====
    let shortCode;
    if (customCode && customCode.trim()) {
      customCode = customCode.trim(); // Extra spaces remove
      if (!isValidCustomCode(customCode))
        // Validation
        return res.render("server", {
          shortUrl: null,
          error: "❌ Invalid custom code! Use letters/numbers/-/_ length 3-30",
          info: null,
        });

      const exists = await Url.findOne({ shortCode: customCode }); // DB me check
      if (exists)
        return res.render("server", {
          shortUrl: null,
          error: "❌ Custom code already taken.",
          info: null,
        });
      shortCode = customCode; // Set custom code
    } else {
      shortCode = shortid.generate(); // Random short code
    }

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days expiry
    const newUrl = await Url.create({ shortCode, longUrl, expiresAt }); // Save new URL
    const shortUrl = `${req.protocol}://${req.get("host")}/${shortCode}`;
    const daysLeft = 7;

    res.render("server", {
      shortUrl,
      error: null,
      info: { clicks: newUrl.clicks, daysLeft },
    });
  } catch (err) {
    console.error("Error:", err); // Error log
    res.render("server", {
      shortUrl: null,
      error: "❌ Server error. Try again.",
      info: null,
    });
  }
};

// ===== GET /:shortCode =====
export const getOriginalUrl = async (req, res) => {
  try {
    const { shortCode } = req.params; // URL parameter
    const urlRecord = await Url.findOne({ shortCode }); // DB me search

    if (!urlRecord)
      return res.status(404).send("<h2>❌ Short URL not found</h2>");
    if (new Date() > new Date(urlRecord.expiresAt))
      return res.status(410).send("<h2>⏳ This link has expired</h2>");

    urlRecord.clicks += 1; // Click increment
    await urlRecord.save(); // Save

    res.redirect(urlRecord.longUrl); // Redirect original URL
  } catch (error) {
    console.error("Error in getOriginalUrl:", error);
    res.status(500).send("<h2>❌ Server Error</h2>");
  }
};
