import { json } from "../_shared/http";

/** Any API address that is not one of ours: a JSON 404, like every other response here. */
const notFound = (): Response => json({ error: "No such endpoint." }, 404);

export const dynamic = "force-dynamic";
export {
  notFound as DELETE,
  notFound as GET,
  notFound as PATCH,
  notFound as POST,
  notFound as PUT,
};
