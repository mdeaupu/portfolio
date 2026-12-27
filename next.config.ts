import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
        port: "",
        pathname: "/u/**",
      },
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "assets.cdn.dicoding.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
  redirects() {
    return [
      {
        source: "/experiences",
        destination: "/experience",
        permanent: true,
      },
      {
        source: "/educations",
        destination: "/education",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
