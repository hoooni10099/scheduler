import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DdayBadge, OverdueBadge } from "./DdayBadge";

describe("DdayBadge", () => {
  it("renders the D-DAY label", () => {
    render(<DdayBadge badge={{ label: "D-DAY", stage: "dday" }} />);
    expect(screen.getByText("D-DAY")).toBeInTheDocument();
  });

  it("renders a tracked D-N label", () => {
    render(<DdayBadge badge={{ label: "D-7", stage: "tracked" }} />);
    expect(screen.getByText("D-7")).toBeInTheDocument();
  });
});

describe("OverdueBadge", () => {
  it("renders the 지연 label", () => {
    render(<OverdueBadge />);
    expect(screen.getByText("지연")).toBeInTheDocument();
  });
});
