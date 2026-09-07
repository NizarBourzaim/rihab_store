import axios from "axios";
import API_URL from "../utils/api";

const siteUrl = "https://rinifaza.com";

export const dynamic = "force-static";

async function getProductIds() {
  try {
    const { data } = await axios.get(`${API_URL}/api/products`, { timeout: 4000 });
    return Array.isArray(data)
      ? data.map((product) => product._id?.toString()).filter(Boolean)
      : [];
  } catch (error) {
    console.warn("Failed to fetch products for sitemap:", error.message);
    return [];
  }
}

export default async function sitemap() {
  const productIds = await getProductIds();
  const pages = ["", "/products", "/about"];
  const productPages = productIds.map((id) => `/products/${id}`);

  return [...pages, ...productPages].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "/products" ? "daily" : "weekly",
    priority: path === "" ? 1 : path === "/products" ? 0.9 : 0.7,
  }));
}