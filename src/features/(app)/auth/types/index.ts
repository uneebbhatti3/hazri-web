/** User returned by better-auth on hazri-api. */
export type SessionUser = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  createdAt: string;
  updatedAt: string;
};

/** Body of GET /api/auth/get-session. null when signed out. */
export type Session = { user: SessionUser } | null;

/** State of the login form. */
export interface LoginFormData {
  email: string;
  password: string;
}

/** State of the signup form. */
export interface SignupFormData {
  name: string;
  email: string;
  password: string;
}

/** Which fields failed validation. */
export type FormErrors<T> = Partial<Record<keyof T, boolean>>;
