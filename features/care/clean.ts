import DOMPurify from "dompurify";
export function clean(html: string) {
  if (typeof window === "undefined") return "";
  const content = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      "p",
      "div",
      "b",
      "strong",
      "em",
      "i",
      "u",
      "br",
      "h2",
      "h3",
      "ul",
      "ol",
      "li",
      "a",
      "img",
      "blockquote",
    ],
    ALLOWED_ATTR: ["src", "alt", "href"],
    RETURN_DOM_FRAGMENT: true,
  });
  content.querySelectorAll("img").forEach((img) => {
    if (
      !/^data:image\/(png|jpeg|webp);base64,/i.test(
        img.getAttribute("src") || "",
      )
    )
      img.remove();
  });
  const box = document.createElement("div");
  box.append(content);
  return box.innerHTML;
}
