import type { Metadata } from "next";
import BlogIndex from "@/src/components/landing/BlogIndex";
import Contact from "@/src/components/landing/Contact";
import Footer from "@/src/components/landing/Footer";
import Navbar from "@/src/components/landing/Navbar";
import { getPosts } from "@/src/lib/blog.server";
import { MediaProvider } from "@/src/components/landing/MediaProvider";
import { getMediaManifest } from "@/src/lib/media.server";

export const metadata: Metadata = {
  title: "Blog - AbstractArt",
  description: "Najważniejsze informacje ze świata marketingu internetowego, technologii i designu. Porady, case studies i inspiracje dla Twojego biznesu.",
};

export default async function BlogPage() {
  const [posts, files] = await Promise.all([getPosts(), getMediaManifest()]);
  return (
    <main className="theme-light min-h-screen bg-cream text-ink">
      <Navbar />
      <MediaProvider files={files}>
        <BlogIndex posts={posts} />
      </MediaProvider>
      <Contact compact />
      <Footer />
    </main>
  );
}
