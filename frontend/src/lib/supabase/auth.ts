export type SupabaseAdminSession = {
  sub: string;
  email: string;
  role: "super_admin" | "editor";
  mustChangePassword: boolean;
};
