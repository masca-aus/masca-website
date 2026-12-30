import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The public site and Payload admin have separate root layouts.
  experimental: { globalNotFound: true },
  // The careers board lived at /career while under construction; keep the
  // old address working for anyone who bookmarked or shared it.
  async redirects() {
    return [
      { source: "/career", destination: "/careers", permanent: true },
      { source: "/cares", destination: "/care", permanent: true },
      { source: "/admin/collections/care-pathways", destination: "/admin/cares", permanent: false },
      { source: "/welfare", destination: "/care", permanent: true },
    ];
  },
};

export default withPayload(nextConfig);
