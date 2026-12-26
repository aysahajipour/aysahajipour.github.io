import { formatToman, packages, type PackageId } from "@/lib/packages";

/** Package, who it suits, starting price and time; prices always come from packages.ts. */
export default function PackageTable({ rows }: { rows: [PackageId, string][] }) {
  return (
    <table className="site-table">
      <thead><tr><th scope="col">بسته</th><th scope="col">مناسب وقتی که</th><th scope="col">شروع قیمت</th><th scope="col">زمان</th></tr></thead>
      <tbody>{rows.map(([id, when]) => {
        const p = packages.fa.items.find(i => i.id === id)!;
        return <tr key={id}><th scope="row">{p.name}</th><td>{when}</td><td>از {formatToman(id, "fa")}</td><td>{p.time}</td></tr>;
      })}</tbody>
    </table>
  );
}
