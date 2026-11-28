import { loadCatalog } from "../../src/catalog-data";
import { Check } from "./check";

export default function CheckPage() {
  return <Check rows={loadCatalog()} />;
}
