/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  images: {
    // Admin panel se aane wali images kisi bhi https host (S3, Cloudinary, UploadThing...) par ho sakti hain.
    // http localhost dev me backend storage se serve hoti hai.
    // Production me apne host se replace kar dena.
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    optimizePackageImports: ["framer-motion", "recharts"],
  },
};
export default nextConfig;
