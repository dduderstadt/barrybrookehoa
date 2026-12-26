import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Stop `next dev` from generating an AGENTS.md file; this project uses CLAUDE.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
