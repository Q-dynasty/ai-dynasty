import { render, screen } from "@testing-library/react";
import MarkdownRenderer from "../components/MarkdownRenderer";

test("renders safe links but never executable HTML or javascript links", () => {
  const { container } = render(
    <MarkdownRenderer
      markdown={
        "[官方资料](https://example.com/docs)\n\n[危险链接](javascript:alert)\n\n<img src=x onerror=alert(1)>"
      }
    />,
  );
  expect(screen.getByRole("link", { name: "官方资料" })).toHaveAttribute(
    "rel",
    "noreferrer",
  );
  expect(screen.getAllByRole("link")).toHaveLength(1);
  expect(container.querySelector("img")).toBeNull();
});

test("preserves code verbatim including an unfinished fenced block", () => {
  render(<MarkdownRenderer markdown={'```python\nprint("hello")'} />);
  expect(screen.getByText('print("hello")')).toBeInTheDocument();
  expect(screen.queryByText("// python")).not.toBeInTheDocument();
});
