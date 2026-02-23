function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function parseTags(tagsInput) {
  if (!tagsInput) return [];

  const source = Array.isArray(tagsInput)
    ? tagsInput
    : String(tagsInput)
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);

  const normalized = source
    .map((tag) => String(tag).trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 10);

  return [...new Set(normalized)];
}

module.exports = {
  isValidHttpUrl,
  parseTags
};
