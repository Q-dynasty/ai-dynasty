import "@testing-library/jest-dom";

globalThis.fetch = async (input) => {
  const url = String(input);

  return {
    ok: true,
    async text() {
      if (url.endsWith(".md")) {
        return "# Mock markdown";
      }

      return "// mock example code";
    },
  };
};
