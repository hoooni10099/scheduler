import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CategoryTabs } from "./CategoryTabs";
import { CategoryFilterProvider } from "../../context/CategoryFilterContext";

describe("CategoryTabs", () => {
  it("defaults to 전체 and switches the pressed tab on click", async () => {
    render(
      <CategoryFilterProvider>
        <CategoryTabs />
      </CategoryFilterProvider>,
    );

    expect(screen.getByRole("button", { name: "전체" })).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(screen.getByRole("button", { name: "개인" }));

    expect(screen.getByRole("button", { name: "개인" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "전체" })).toHaveAttribute("aria-pressed", "false");
  });
});
