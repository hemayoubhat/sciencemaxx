import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "USER" | "MOD" | "ADMIN";
    } & DefaultSession["user"];
  }
}
