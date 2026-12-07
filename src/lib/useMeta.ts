import { useEffect } from "react";

/**
 * Gives a route its own title and description. Search engines that execute
 * JavaScript see these; everyone else gets the defaults in index.html.
 */
export function useMeta(title: string, description: string) {
  useEffect(() => {
    document.title = title;
    let tag = document.querySelector('meta[name="description"]');
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute("name", "description");
      document.head.appendChild(tag);
    }
    tag.setAttribute("content", description);
  }, [title, description]);
}
