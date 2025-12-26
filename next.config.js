/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone", 

  reactStrictMode: true,

  images: {
    domains: ["res.cloudinary.com", "via.placeholder.com"],
  },
};

module.exports = nextConfig;



