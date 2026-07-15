import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { createI18n } from "@/i18n/config";
import { useField } from "@/hooks/useField";
import { required } from "@/utilities/validation/validators";
import { Input } from "./Input";

function renderWithI18n(ui: React.ReactElement) {
  return render(<I18nextProvider i18n={createI18n("en-US")}>{ui}</I18nextProvider>);
}

function TextFieldHarness() {
  const field = useField({ validators: [required] });
  return (
    <>
      <Input field={field} name="email" label="Email" type="email" />
      <button type="button" onClick={() => field.validate()}>
        Validate
      </button>
    </>
  );
}

function RadioGroupHarness() {
  const field = useField<"basic" | "pro">({ initialValue: "basic" });
  return (
    <>
      <Input field={field} name="basic" label="Basic" type="radio" value="basic" />
      <Input field={field} name="pro" label="Pro" type="radio" value="pro" />
    </>
  );
}

describe("Input", () => {
  it("renders the label and forwards typed text to the field", async () => {
    const user = userEvent.setup();
    renderWithI18n(<TextFieldHarness />);

    const field = screen.getByLabelText("Email");
    await user.type(field, "a@b.com");

    expect(field).toHaveValue("a@b.com");
  });

  it("shows the localized error message once the field has been validated", async () => {
    const user = userEvent.setup();
    renderWithI18n(<TextFieldHarness />);

    await user.click(screen.getByRole("button", { name: "Validate" }));

    expect(await screen.findByText("This field is required.")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
  });

  it("radio inputs reflect the shared field value and update it on click", async () => {
    const user = userEvent.setup();
    renderWithI18n(<RadioGroupHarness />);

    const basic = screen.getByLabelText("Basic") as HTMLInputElement;
    const pro = screen.getByLabelText("Pro") as HTMLInputElement;

    expect(basic.checked).toBe(true);
    expect(pro.checked).toBe(false);

    await user.click(pro);

    expect(basic.checked).toBe(false);
    expect(pro.checked).toBe(true);
  });
});
