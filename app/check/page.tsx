import { loadCatalog, catalogCheckedAt } from "@/src/catalog/load";
import { Check } from "./check";

export default function CheckPage() {
  return <Check rows={loadCatalog()} checkedAt={catalogCheckedAt} />;
}
