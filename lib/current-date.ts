import { cacheLife } from "next/cache";

export async function getCurrentDate() {
  "use cache";
  cacheLife("max");

  return new Date();
}
