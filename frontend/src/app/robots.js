const siteUrl = "https://rinifaza.com";

export const dynamic = "force-static";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",
          "/cart/",
          "/login/",
          "/register/",
          "/profile/",
          "/forgot-password/",
          "/reset-password/",
          "/verify-email/",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}