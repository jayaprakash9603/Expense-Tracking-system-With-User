import React, { useState } from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { RadioGroup, RadioGroupItem } from "./motion-radio-group";

function GenderPicker({ onChange }) {
  const [value, setValue] = useState("");
  return (
    <RadioGroup
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onChange(next);
      }}
    >
      <label htmlFor="gender-female">
        <RadioGroupItem value="female" id="gender-female" />
        <span>Female</span>
      </label>
      <label htmlFor="gender-male">
        <RadioGroupItem value="male" id="gender-male" />
        <span>Male</span>
      </label>
    </RadioGroup>
  );
}

describe("motion radio group", () => {
  it("selects the option when its label is clicked", () => {
    const received = [];
    render(<GenderPicker onChange={(value) => received.push(value)} />);

    fireEvent.click(screen.getByText("Male"));

    expect(received).toEqual(["male"]);
    expect(screen.getByRole("radio", { name: "Male" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Female" })).toHaveAttribute("aria-checked", "false");
  });
});
