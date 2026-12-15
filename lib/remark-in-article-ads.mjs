/**
 * Remark plugin: inserts <InArticleAd placement="..." /> between top-level blocks of every MDX article.
 *
 * Positions (word counts are of the article body):
 *   1. after the 2nd paragraph (the intro);
 *   2. before the H2 nearest the middle of the article;
 *   3. only for articles over 1,800 words: before the H2 nearest 75% of the way through.
 * A position is used only if the blocks on both sides are ordinary text: the block before must be a
 * paragraph and the block after a paragraph or a heading. Nothing is placed next to a table, list,
 * photo, chart, code block, quote or other component; the next clean boundary is used instead.
 * Spacing: at least 3 paragraphs and 350 words between two ads, and at least 250 words after the last
 * one, so an ad never sits near the FAQ or the Multiplex below the article.
 */

const MIN_WORDS_BETWEEN = 350;
const MIN_PARAGRAPHS_BETWEEN = 3;
const MIN_WORDS_AFTER_LAST = 250;
const THIRD_AD_MIN_WORDS = 1800;

function textOf(node) {
  if (!node) return "";
  if (typeof node.value === "string" && node.type !== "mdxjsEsm") return node.value + " ";
  return (node.children ?? []).map(textOf).join("");
}

function countWords(node) {
  return textOf(node).split(/\s+/).filter(Boolean).length;
}

/** A paragraph that only wraps an image or a component is not text. */
function isTextParagraph(node) {
  if (node.type !== "paragraph") return false;
  return node.children.some((c) => (c.type === "text" && c.value.trim()) || ["strong", "emphasis", "link", "inlineCode"].includes(c.type));
}

function kindOf(node) {
  if (node.type === "mdxjsEsm" || node.type === "mdxFlowExpression" || node.type === "yaml") return "skip";
  if (isTextParagraph(node)) return "p";
  if (node.type === "heading") return node.depth === 2 ? "h2" : "h";
  return "other";
}

function adNode(placement) {
  return {
    type: "mdxJsxFlowElement",
    name: "InArticleAd",
    attributes: [{ type: "mdxJsxAttribute", name: "placement", value: placement }],
    children: []
  };
}

export default function remarkInArticleAds() {
  return (tree) => {
    const blocks = (tree.children ?? []).map((node, index) => ({ node, index, kind: kindOf(node), words: countWords(node) }));
    const content = blocks.filter((b) => b.kind !== "skip");
    if (content.length < 4) return;

    // Boundary k = insert before content[k]. Words and paragraphs before each boundary.
    const wordsBefore = [0];
    const parasBefore = [0];
    content.forEach((b, i) => {
      wordsBefore[i + 1] = wordsBefore[i] + b.words;
      parasBefore[i + 1] = parasBefore[i] + (b.kind === "p" ? 1 : 0);
    });
    const total = wordsBefore[content.length];

    const clean = (k) => k > 0 && k < content.length && content[k - 1].kind === "p" && ["p", "h2", "h"].includes(content[k].kind);
    const spaced = (k, chosen) =>
      total - wordsBefore[k] >= MIN_WORDS_AFTER_LAST &&
      chosen.every(
        (c) =>
          Math.abs(wordsBefore[k] - wordsBefore[c]) >= MIN_WORDS_BETWEEN &&
          Math.abs(parasBefore[k] - parasBefore[c]) >= MIN_PARAGRAPHS_BETWEEN
      );

    const chosen = [];

    // 1. After the 2nd paragraph, or the next clean boundary after it.
    const secondPara = content.findIndex((_, i) => parasBefore[i + 1] === 2 && content[i].kind === "p");
    if (secondPara >= 0) {
      for (let k = secondPara + 1; k < content.length; k++) {
        if (clean(k) && spaced(k, chosen)) {
          chosen.push(k);
          break;
        }
      }
    }

    // 2 and 3. Before the H2 nearest a target share of the words; any clean boundary if no H2 fits.
    const nearest = (target) => {
      const candidates = content.map((_, k) => k).filter((k) => clean(k) && spaced(k, chosen));
      if (candidates.length === 0) return -1;
      const h2s = candidates.filter((k) => content[k].kind === "h2");
      const pool = h2s.length > 0 ? h2s : candidates;
      return pool.reduce((best, k) => (Math.abs(wordsBefore[k] - target) < Math.abs(wordsBefore[best] - target) ? k : best));
    };
    const middle = nearest(total * 0.5);
    if (middle >= 0) chosen.push(middle);
    if (total > THIRD_AD_MIN_WORDS) {
      const late = nearest(total * 0.75);
      if (late >= 0) chosen.push(late);
    }

    // Insert from the end so earlier indexes stay valid; number the ads top to bottom.
    const sorted = [...chosen].sort((a, b) => a - b);
    sorted
      .map((k, n) => ({ at: content[k].index, placement: `in-article-${n + 1}` }))
      .reverse()
      .forEach(({ at, placement }) => tree.children.splice(at, 0, adNode(placement)));
  };
}
