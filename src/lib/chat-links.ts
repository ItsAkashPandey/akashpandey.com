/**
 * Small models sometimes write a site link the wrong way round,
 * `[/publications/x]("Title")`, or leave a bare path after a quoted title,
 * `"Title" (/publications/x)`. Both are turned into `[Title](/path)` before
 * the reply is rendered, so they still read as links.
 */
const REVERSED = /\[(\/[\w\-/#?=&.]+)\]\(\s*"?([^()"\n]+?)"?\s*\)/g;
const QUOTED_TITLE_PATH =
  /"([^"\n]{3,200})"\s*\((\/(?:activities|publications|skills|contact)[\w\-/#?=&.]*)\)/g;

export function repairChatLinks(text: string) {
  return text
    .replace(REVERSED, (match, path: string, label: string) =>
      /^(\/|https?:|mailto:)/.test(label.trim())
        ? match
        : `[${label.trim()}](${path})`,
    )
    .replace(QUOTED_TITLE_PATH, (_match, title: string, path: string) => {
      return `[${title}](${path})`;
    });
}
