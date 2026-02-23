const QRCode = require("qrcode");
const mongoose = require("mongoose");
const Url = require("../models/Url");
const { generateShortCode } = require("../utils/generateShortCode");
const { isValidHttpUrl, parseTags } = require("../utils/validators");

function resolveBaseUrl(req) {
  const explicitBase = process.env.BASE_URL;
  if (explicitBase) return explicitBase;

  const forwardedProto = req.get("x-forwarded-proto");
  const proto = forwardedProto || req.protocol || "http";
  const host = req.get("x-forwarded-host") || req.get("host");

  if (!host) return "http://localhost:8080";
  return `${proto}://${host}`;
}

function toPublicUrl(doc, baseUrl) {
  return {
    id: doc._id,
    originalUrl: doc.originalUrl,
    shortCode: doc.shortCode,
    shortUrl: `${baseUrl}/${doc.shortCode}`,
    clickCount: doc.clickCount,
    tags: doc.tags,
    qrCodeDataUrl: doc.qrCodeDataUrl,
    createdAt: doc.createdAt
  };
}

async function createUrl(req, res, next) {
  try {
    const { originalUrl, tags } = req.body;

    if (!originalUrl || !isValidHttpUrl(originalUrl)) {
      return res.status(400).json({ message: "Please provide a valid HTTP/HTTPS URL" });
    }

    const normalizedTags = parseTags(tags);

    let shortCode;
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const candidate = generateShortCode();
      const exists = await Url.exists({ shortCode: candidate });
      if (!exists) {
        shortCode = candidate;
        break;
      }
    }

    if (!shortCode) {
      return res.status(500).json({ message: "Could not allocate a unique short code" });
    }

    const baseUrl = resolveBaseUrl(req);
    const shortUrl = `${baseUrl}/${shortCode}`;
    const qrCodeDataUrl = await QRCode.toDataURL(shortUrl, {
      width: 180,
      margin: 1
    });

    const created = await Url.create({
      originalUrl,
      shortCode,
      tags: normalizedTags,
      qrCodeDataUrl
    });

    await req.logActivity({
      type: "LINK_CREATED",
      shortCode: created.shortCode,
      originalUrl: created.originalUrl,
      metadata: {
        tags: created.tags
      }
    });

    return res.status(201).json(toPublicUrl(created, baseUrl));
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({ message: "Short code collision. Try again." });
    }
    return next(error);
  }
}

async function listUrls(req, res, next) {
  try {
    const { search = "", sortBy = "createdAt", order = "desc", tag } = req.query;

    const filter = {};
    if (search) {
      filter.$or = [
        { shortCode: { $regex: search, $options: "i" } },
        { originalUrl: { $regex: search, $options: "i" } }
      ];
    }

    if (tag) {
      filter.tags = String(tag).trim().toLowerCase();
    }

    const sortableFields = new Set(["clickCount", "createdAt", "shortCode", "originalUrl"]);
    const normalizedSortBy = sortableFields.has(sortBy) ? sortBy : "createdAt";
    const sortDirection = order === "asc" ? 1 : -1;

    const baseUrl = resolveBaseUrl(req);
    const urls = await Url.find(filter)
      .sort({ [normalizedSortBy]: sortDirection })
      .lean();

    return res.json(urls.map((doc) => toPublicUrl(doc, baseUrl)));
  } catch (error) {
    return next(error);
  }
}

async function deleteUrl(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid URL id" });
    }

    const deleted = await Url.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "URL not found" });
    }

    await req.logActivity({
      type: "LINK_DELETED",
      shortCode: deleted.shortCode,
      originalUrl: deleted.originalUrl,
      metadata: {
        clickCount: deleted.clickCount
      }
    });

    return res.json({ message: "URL deleted" });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createUrl,
  listUrls,
  deleteUrl
};
