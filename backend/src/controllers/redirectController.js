const Url = require("../models/Url");

async function handleRedirect(req, res, next) {
  try {
    const { shortCode } = req.params;

    if (!shortCode || shortCode.startsWith("api")) {
      return res.status(404).json({ message: "Link not found" });
    }

    const urlDoc = await Url.findOne({ shortCode });
    if (!urlDoc) {
      return res.status(404).json({ message: "Short URL not found" });
    }

    await Url.updateOne({ _id: urlDoc._id }, { $inc: { clickCount: 1 } });

    await req.logActivity({
      type: "LINK_CLICKED",
      shortCode: urlDoc.shortCode,
      originalUrl: urlDoc.originalUrl,
      metadata: {
        ip: req.ip,
        userAgent: req.get("user-agent") || "unknown"
      }
    });

    return res.redirect(urlDoc.originalUrl);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  handleRedirect
};
