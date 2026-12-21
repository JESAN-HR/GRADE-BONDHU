// @vitest-environment jsdom
import { useState } from "react";
import { it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Select, Field } from "../src/ui";
function Form() {
  const [value, set] = useState(""),
    [mode, choose] = useState("Marks");
  return (
    <>
      <Select
        label="Mode"
        value={mode}
        set={choose}
        options={["Grade", "Marks"]}
      />
      {mode === "Marks" && (
        <Field label="প্রাপ্ত নম্বর" decimal value={value} set={set} />
      )}
    </>
  );
}
it("preserves mixed digit input across mode changes", async () => {
  const u = userEvent.setup();
  render(<Form />);
  await u.type(screen.getByLabelText("প্রাপ্ত নম্বর"), "৭৯.99");
  await u.selectOptions(screen.getByLabelText("Mode"), "Grade");
  await u.selectOptions(screen.getByLabelText("Mode"), "Marks");
  expect((screen.getByLabelText("প্রাপ্ত নম্বর") as HTMLInputElement).value).toBe(
    "৭৯.99",
  );
});
