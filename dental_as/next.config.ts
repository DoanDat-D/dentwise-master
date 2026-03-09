import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "ui-avatars.com",
      },
      {
        protocol: "https",
        hostname: "img.clerk.com",
      },
<<<<<<< HEAD
      {
        protocol: "https",
        hostname: "images.clerk.dev",
      },
=======
>>>>>>> 3510605e54532861a01d121c1c1e5e22607efb62
    ],
  },
};

export default nextConfig;
