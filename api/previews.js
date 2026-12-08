const PROJECT_KEYS = [
  "inguide",
  "medzyra",
  "medband",
  "react-portfolio",
  "studyaura",
  "personal-portfolio",
];

function previewProjectKey(publicId) {
  const filename = publicId.split("/").pop() || "";
  return PROJECT_KEYS.find((key) =>
    new RegExp(`^${key}-preview(?:-\\d+)?$`, "i").test(filename),
  );
}

export async function fetchProjectPreviews(env = process.env) {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    const error = new Error("Preview service is not configured");
    error.statusCode = 503;
    throw error;
  }

  try {
    const auth = Buffer.from(`${CLOUDINARY_API_KEY}:${CLOUDINARY_API_SECRET}`).toString("base64");
    const previews = Object.fromEntries(PROJECT_KEYS.map((key) => [key, []]));
    let cursor;
    let pages = 0;

    do {
      const url = new URL(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/resources/by_asset_folder`,
      );
      url.searchParams.set("asset_folder", "Preview");
      url.searchParams.set("max_results", "500");
      url.searchParams.set("direction", "asc");
      url.searchParams.set("fields", "public_id,secure_url,resource_type,format");
      if (cursor) url.searchParams.set("next_cursor", cursor);

      const result = await fetch(url, {
        headers: { Authorization: `Basic ${auth}` },
      });
      if (!result.ok) throw new Error(`Cloudinary returned ${result.status}`);

      const page = await result.json();
      for (const asset of page.resources || []) {
        if (asset.resource_type !== "image") continue;
        const key = previewProjectKey(asset.public_id || "");
        if (!key || !asset.secure_url) continue;
        const number = (asset.public_id.match(/-(\d+)$/) || [])[1];
        previews[key].push({
          src: asset.secure_url,
          alt: `${key} project screenshot${number ? ` ${number}` : ""}`,
          caption: `Preview ${number || previews[key].length + 1}`,
        });
      }

      cursor = page.next_cursor;
      pages += 1;
    } while (cursor && pages < 10);

    return previews;
  } catch (error) {
    if (error.statusCode) throw error;
    throw new Error("Unable to fetch project previews");
  }
}

export default async function handler(request, response) {
  response.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed" });
  }

  try {
    const previews = await fetchProjectPreviews();
    return response.status(200).json({ previews });
  } catch (error) {
    const status = error.statusCode || 502;
    const message = status === 503
      ? "Preview service is not configured"
      : "Unable to fetch project previews";
    return response.status(status).json({ error: message });
  }
}
