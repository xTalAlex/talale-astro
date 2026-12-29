import { submitForm } from "../../support/dom";

export const getMessageBoxForm = () =>
  document.getElementById("messagebox") as HTMLFormElement;
export const getMessage = () =>
  document.getElementById("message") as HTMLTextAreaElement;
export const getEmail = () =>
  document.getElementById("email") as HTMLInputElement;
export const getPrivacy = () =>
  document.getElementById("privacy-check") as HTMLInputElement;
export const getSubmit = () =>
  document.getElementById("submit-button") as HTMLButtonElement;

export const fillMessageBoxForm = (
  message = "  Thank you for your help!  ",
  email = "ada@example.com",
  privacy = true,
) => {
  getMessage().value = message;
  getEmail().value = email;
  getPrivacy().checked = privacy;
  getMessageBoxForm().dispatchEvent(new Event("input", { bubbles: true }));
};

export const submitMessageBoxForm = () => {
  submitForm(getMessageBoxForm());
};
