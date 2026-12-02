import { cache } from "react";
import type { Document } from "@contentful/rich-text-types";
import { getLocalPosts, type BlogPost, type BlogSummary } from "./blog";
import { queryContentful, resolveAsset, resolveGallery, type ContentfulMediaFields } from "./contentful.server";

type SummaryFields = Pick<BlogSummary, "slug" | "title" | "excerpt" | "category" | "date"> & {
  author?: string;
  readingTime?: number;
};
type Fields = ContentfulMediaFields & SummaryFields & { body: Document };

function summary(fields: SummaryFields, cover: BlogSummary["cover"], fallback: BlogSummary["fallback"] = "gradient-red"): BlogSummary {
  return {
    slug: fields.slug,
    title: fields.title,
    excerpt: fields.excerpt,
    category: fields.category,
    date: fields.date.slice(0, 10),
    author: fields.author ?? "AbstractArt",
    readingTime: fields.readingTime ?? 1,
    cover,
    fallback,
  };
}

export const getPosts = cache(async (): Promise<BlogSummary[]> => {
  const posts = await queryContentful<Fields, BlogSummary>("blogPost", {
    order: "-fields.date,sys.id",
    select: ["slug", "title", "excerpt", "category", "date", "author", "readingTime", "cover"],
  }, (fields, assets) => summary(fields, resolveAsset(fields.cover, assets)));
  return posts ?? getLocalPosts().map((post) => summary(post, post.cover, post.fallback));
});

export const getPostBySlug = cache(async (slug: string): Promise<BlogPost | undefined> => {
  const posts = await queryContentful<Fields, BlogPost>("blogPost", { slug }, (fields, assets) => ({
    ...summary(fields, resolveAsset(fields.cover, assets)),
    body: fields.body,
    gallery: resolveGallery(fields.gallery, assets),
  }));
  if (posts) return posts[0];
  const post = getLocalPosts().find((item) => item.slug === slug);
  return post && { ...post, gallery: [] };
});
