import ProductDetailsClient from "./ProductDetailsClient";
import axios from "axios";
import API_URL from "../../../utils/api";

export const dynamic = "force-static";

export async function generateStaticParams() {
  try {
    const { data } = await axios.get(`${API_URL}/api/products`, { timeout: 4000 });
    if (!data || data.length === 0) return [{ id: "placeholder" }];
    
    return data.map((product) => ({
      id: product._id.toString(),
    }));
  } catch (error) {
    console.warn("Backend unreachable during build, using placeholder:", error.message);
    return [{ id: "placeholder" }];
  }
}

async function getProduct(id) {
  try {
    const { data } = await axios.get(`${API_URL}/api/products/${id}`, { timeout: 4000 });
    return data;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return {
      title: "Product Not Found",
      description: "The requested Rinifaza product could not be found.",
      robots: { index: false, follow: true },
    };
  }

  const productName = product.name || "Rinifaza product";
  const description =
    product.description ||
    `Discover ${productName}, part of Rinifaza's luxurious modest fashion collection.`;
  const canonical = `/products/${id}`;
  const image = product.images?.[0] || product.image;

  return {
    title: productName,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      url: canonical,
      title: `${productName} | Rinifaza`,
      description,
      images: image ? [image] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${productName} | Rinifaza`,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function Page({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  
  return <ProductDetailsClient initialProduct={product} />;
}