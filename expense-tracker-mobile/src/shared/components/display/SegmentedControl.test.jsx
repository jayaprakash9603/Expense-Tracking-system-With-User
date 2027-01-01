import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SegmentedControl } from "./SegmentedControl";

const options = [
  { value: "all", label: "All" },
  { value: "outflow", label: "Loss", activeClassName: "bg-red-500" },
  { value: "inflow", label: "Gain", activeClassName: "bg-green-500" },
];

describe("SegmentedControl", () => {
  it("reflects the controlled value and does not change on its own", () => {
    const onChange = vi.fn();
    render(<SegmentedControl value="outflow" onChange={onChange} options={options} ariaLabel="Flow" />);

    expect(screen.getByRole("radio", { name: "Loss" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "All" }).getAttribute("aria-checked")).toBe("false");

    fireEvent.click(screen.getByRole("radio", { name: "Gain" }));
    expect(onChange).toHaveBeenCalledWith("inflow");
    // Still controlled: the parent did not update value, so Loss stays selected.
    expect(screen.getByRole("radio", { name: "Loss" }).getAttribute("aria-checked")).toBe("true");
  });

  it("moves selection with arrow keys and wraps around", () => {
    const onChange = vi.fn();
    render(<SegmentedControl value="all" onChange={onChange} options={options} />);

    fireEvent.keyDown(screen.getByRole("radio", { name: "All" }), { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("outflow");

    fireEvent.keyDown(screen.getByRole("radio", { name: "All" }), { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith("inflow");
  });

  it("applies each option's own active colour", () => {
    render(<SegmentedControl value="inflow" options={options} />);
    expect(screen.getByRole("radio", { name: "Gain" }).className).toContain("bg-green-500");
    expect(screen.getByRole("radio", { name: "Loss" }).className).not.toContain("bg-red-500");
  });
});
