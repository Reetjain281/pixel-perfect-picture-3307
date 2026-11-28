import { expect, it } from "vitest";

const url = process.env["SUPABASE_URL"];
const publicKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
const serviceKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];

it.skipIf(!url || !publicKey || !serviceKey)(
  "public readers can see published internships but not private drafts",
  async () => {
    if (!url || !publicKey || !serviceKey) throw new Error("Missing database test configuration");
    const id = crypto.randomUUID();
    const endpoint = `${url}/rest/v1/internships`;
    const adminHeaders = { apikey: serviceKey, "Content-Type": "application/json" };
    const read = async () => {
      const response = await fetch(`${endpoint}?id=eq.${id}&select=id,is_published`, {
        headers: { apikey: publicKey },
      });
      expect(response.status).toBe(200);
      return response.json();
    };
    try {
      const inserted = await fetch(endpoint, {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({
          id,
          company: "Access test",
          title: "Private test listing",
          domain: "Web Dev",
          location: "Remote",
          work_type: "Remote",
          stipend: 0,
          duration: 1,
          skills: [],
          description: "Temporary access-control test",
        }),
      });
      expect(inserted.status).toBe(201);
      expect(await read()).toEqual([]);
      const published = await fetch(`${endpoint}?id=eq.${id}`, {
        method: "PATCH",
        headers: adminHeaders,
        body: JSON.stringify({ is_published: true }),
      });
      expect(published.status).toBe(204);
      expect(await read()).toEqual([{ id, is_published: true }]);
    } finally {
      const removed = await fetch(`${endpoint}?id=eq.${id}`, {
        method: "DELETE",
        headers: adminHeaders,
      });
      expect(removed.status).toBe(204);
    }
  },
);
