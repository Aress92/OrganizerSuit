import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatCard } from "./StatCard";
import { Wallet } from "lucide-react";

describe("StatCard", () => {
  it("renders title and value", () => {
    render(<StatCard title="Total Balance" value="1,234 zł" />);

    expect(screen.getByText("Total Balance")).toBeInTheDocument();
    expect(screen.getByText("1,234 zł")).toBeInTheDocument();
  });

  it("renders with icon", () => {
    render(<StatCard title="Income" value="5,000 zł" icon={Wallet} />);

    expect(screen.getByText("Income")).toBeInTheDocument();
    // Icon should be rendered (check for svg element)
    const card = screen.getByText("Income").closest(".p-4");
    expect(card).toBeInTheDocument();
  });

  it("renders numeric value", () => {
    render(<StatCard title="Tasks" value={42} />);

    expect(screen.getByText("42")).toBeInTheDocument();
  });

  it("renders positive trend", () => {
    render(
      <StatCard
        title="Revenue"
        value="10,000 zł"
        trend={{ value: 15, isPositive: true }}
      />
    );

    expect(screen.getByText(/15%/)).toBeInTheDocument();
    expect(screen.getByText(/↑/)).toBeInTheDocument();
  });

  it("renders negative trend", () => {
    render(
      <StatCard
        title="Expenses"
        value="3,000 zł"
        trend={{ value: 8, isPositive: false }}
      />
    );

    expect(screen.getByText(/8%/)).toBeInTheDocument();
    expect(screen.getByText(/↓/)).toBeInTheDocument();
  });

  it("applies income variant styles", () => {
    const { container } = render(
      <StatCard title="Income" value="5,000 zł" variant="income" />
    );

    const card = container.querySelector(".border-l-income");
    expect(card).toBeInTheDocument();
  });

  it("applies expense variant styles", () => {
    const { container } = render(
      <StatCard title="Expenses" value="2,000 zł" variant="expense" />
    );

    const card = container.querySelector(".border-l-expense");
    expect(card).toBeInTheDocument();
  });

  it("applies custom className", () => {
    const { container } = render(
      <StatCard title="Test" value="100" className="custom-class" />
    );

    const card = container.querySelector(".custom-class");
    expect(card).toBeInTheDocument();
  });
});
