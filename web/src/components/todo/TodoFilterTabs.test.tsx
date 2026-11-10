import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TodoFilterTabs } from "./TodoFilterTabs";

describe("TodoFilterTabs", () => {
  it("marks the active filter and calls onChange when another tab is clicked", async () => {
    const onChange = vi.fn();
    render(<TodoFilterTabs value="today" onChange={onChange} />);

    expect(screen.getByRole("button", { name: "오늘" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "완료됨" })).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(screen.getByRole("button", { name: "완료됨" }));
    expect(onChange).toHaveBeenCalledWith("done");
  });
});
