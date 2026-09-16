import "./site.css";
import { getOpenBatch } from "@/lib/public-data";
import { HeaderClient } from "./HeaderClient";
import { Cursor } from "./Cursor";
import { PageCurtain } from "./PageCurtain";

/**
 * Public site header. Fetches the open batch so the menus can show live
 * status, and mounts the site-wide client effects (page-enter curtain and the
 * desktop cursor) since it is rendered once on every public page.
 */
export async function SiteHeader() {
  const batch = await getOpenBatch();
  return (
    <>
      <HeaderClient batch={batch ? { name: batch.name, code: batch.code } : null} />
      <PageCurtain />
      <Cursor />
    </>
  );
}
