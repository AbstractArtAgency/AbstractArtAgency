import Markdown, { defaultUrlTransform, type Components } from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import MediaVideo from "@/src/components/ui/MediaVideo";
import ContentfulEmbed from "./ContentfulEmbed";
import styles from "./RealisationDescription.module.css";

const schema: typeof defaultSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    a: [
      ...(defaultSchema.attributes?.a ?? []).filter((entry) => !Array.isArray(entry) || entry[0] !== "className"),
      ["className", "embedly-card", "data-footnote-backref"],
    ],
    source: ["src", "type"],
    video: ["src", "poster"],
  },
  protocols: {
    ...defaultSchema.protocols,
    href: [...(defaultSchema.protocols?.href ?? []), "tel"],
    poster: ["https", "http"],
  },
  tagNames: [...(defaultSchema.tagNames ?? []), "figure", "figcaption", "mark", "small", "u", "video"],
  strip: [...(defaultSchema.strip ?? []), "style", "iframe"],
};

const videoExtension = /\.(?:mp4|webm|mov|ogv|m4v)(?:[?#]|$)/i;
const contentfulMedia = /^https:\/\/(?:videos|assets|downloads)(?:\.eu)?\.ctfassets\.net\//i;

function InlineVideo({ src, label, poster }: { src: string; label?: string; poster?: string }) {
  return (
    <span className={`group/media ${styles.video}`}>
      <MediaVideo src={src} label={label || "Film w opisie realizacji"} poster={poster} controls />
    </span>
  );
}

const components: Components = {
  h1: "h2",
  h2: "h3",
  h3: "h4",
  h4: "h5",
  h5: "h6",
  a({ node, href, children, ...props }) {
    if (!href) return children;
    const classes = node?.properties.className;
    const isEmbed = Array.isArray(classes) && classes.includes("embedly-card") && /^https?:\/\//i.test(href);
    if ((isEmbed || contentfulMedia.test(href)) && videoExtension.test(href)) {
      return <InlineVideo src={href} label={props.title} />;
    }
    if (isEmbed) {
      return <a className="block" data-contentful-embed="" data-card-width="100%" data-card-align="left" href={href}>{children || href}</a>;
    }
    return <a href={href} {...props}>{children}</a>;
  },
  img({ src, alt, width, height, title }) {
    if (typeof src !== "string" || !src) return alt || null;
    if (videoExtension.test(src)) return <InlineVideo src={src} label={alt} />;
    // eslint-disable-next-line @next/next/no-img-element -- Markdown can reference images from arbitrary author-provided hosts.
    return <img src={src} alt={alt ?? ""} width={width} height={height} title={title} loading="lazy" decoding="async" />;
  },
  video({ node, src, poster, title }) {
    const source = node?.children.find((child) =>
      child.type === "element" && child.tagName === "source" && typeof child.properties.src === "string",
    );
    const file = src || (source?.type === "element" ? source.properties.src : undefined);
    return typeof file === "string" && file ? <InlineVideo src={file} label={title} poster={poster} /> : null;
  },
  table({ children }) {
    return <div className={styles.tableScroll}><table>{children}</table></div>;
  },
};

export default function RealisationDescription({ markdown }: { markdown: string }) {
  const content = (
    <Markdown
      components={components}
      remarkPlugins={[remarkGfm]}
      remarkRehypeOptions={{ clobberPrefix: "" }}
      rehypePlugins={[rehypeRaw, [rehypeSanitize, schema]]}
      urlTransform={(url, key) => {
        if (url.startsWith("//")) return `https:${url}`;
        if (key === "href" && url.startsWith("#") && url.length > 1) return `#${defaultSchema.clobberPrefix}${url.slice(1)}`;
        if (key === "href" && /^tel:/i.test(url)) return url;
        return defaultUrlTransform(url);
      }}
    >
      {markdown}
    </Markdown>
  );

  if (markdown.includes("embedly-card")) {
    return <ContentfulEmbed className={styles.content}>{content}</ContentfulEmbed>;
  }
  return <div className={styles.content}>{content}</div>;
}
