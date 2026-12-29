import { submitForm } from "../../support/dom";

export const getLoginModal = () =>
  document.getElementById("login_modal") as HTMLDialogElement;
export const getLoginAlert = () =>
  document.getElementById("login-modal-alert") as HTMLElement;
export const getAlertMessage = () =>
  document.getElementById("login-modal-alert-message") as HTMLElement;
export const getLoginForm = () =>
  document.getElementById("login-form") as HTMLFormElement;

export const setInput = (id: string, value: string) => {
  const input = document.getElementById(id) as HTMLInputElement;
  input.value = value;
};

export const setCredentials = (
  email = "ada@example.com",
  password = "secret",
) => {
  setInput("login-email", email);
  setInput("login-password", password);
};

export const submitLoginForm = () => {
  submitForm(getLoginForm());
};
