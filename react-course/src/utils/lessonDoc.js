export function slugifyHeading(text, index) {
  return `lesson-section-${index + 1}`;
}

export function extractLessonHeadings(markdown) {
  if (!markdown) {
    return [];
  }

  const headings = [];
  let inCodeBlock = false;

  markdown.split("\n").forEach((line) => {
    const trimmed = line.trim();

    if (trimmed.startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      return;
    }

    if (inCodeBlock) {
      return;
    }

    if (trimmed.startsWith("## ")) {
      const label = trimmed.slice(3).trim();
      headings.push({
        id: slugifyHeading(label, headings.length),
        label,
      });
    }
  });

  return headings;
}
