"use client";

// The School profile's own section forms, for onboarding to reuse, so the two screens can never disagree.
// Not exported from the feature index: that file re-exports the server page, which a client component cannot import.
export {
  AcademicForm,
  ContactForm,
  IdentityForm,
} from "./components/forms/edit-forms";
export { Txt } from "./components/forms/fields";
