import {
  CATEGORY_LABEL,
  lotProfit,
  lotRoi,
  lotSalePrice,
  money,
  pct,
  signedMoney,
  STATUS_LABEL,
  type Lot,
  type LotStatus,
} from "../lib/lots";

export function StatusPill({ status }: { status: LotStatus }) {
  return <span className={`pill pill--${status}`}>{STATUS_LABEL[status]}</span>;
}

interface Props {
  lots: Lot[];
  onEdit: (lot: Lot) => void;
  onSell: (lot: Lot) => void;
  onList: (lot: Lot) => void;
  onDelete: (lot: Lot) => void;
}

export function InventoryTable({ lots, onEdit, onSell, onList, onDelete }: Props) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col" className="num">Cost</th>
            <th scope="col" className="num">Sale</th>
            <th scope="col" className="num">Profit</th>
            <th scope="col" className="num col-roi">ROI</th>
            <th scope="col">Status</th>
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {lots.length === 0 && (
            <tr>
              <td colSpan={7} className="table__empty">
                No items match those filters.
              </td>
            </tr>
          )}
          {lots.map((lot) => {
            const profit = lotProfit(lot);
            const roi = lotRoi(lot);
            return (
              <tr key={lot.id}>
                <td>
                  <div className="pair__name">
                    {lot.brand} {lot.model}
                  </div>
                  <div className="pair__meta">
                    <span className="chip chip--cat">{CATEGORY_LABEL[lot.category]}</span>
                    {lot.colorway && <span>{lot.colorway}</span>}
                    {lot.size && (
                      <span className="chip">{lot.category === "watches" ? `${lot.size}mm` : lot.size}</span>
                    )}
                    <span>{lot.condition}</span>
                  </div>
                </td>
                <td className="num" data-label="Cost">
                  {money(lot.purchasePrice)}
                </td>
                <td className="num" data-label="Sale">
                  {money(lotSalePrice(lot))}
                  <span className="cell-note">{lot.status === "sold" ? "sold" : "ask"}</span>
                </td>
                <td className={`num ${profit >= 0 ? "good" : "bad"}`} data-label="Profit">
                  {signedMoney(profit)}
                </td>
                <td className={`num col-roi ${roi >= 0 ? "good" : "bad"}`} data-label="ROI">
                  {pct(roi)}
                </td>
                <td>
                  <StatusPill status={lot.status} />
                </td>
                <td>
                  <div className="row-actions">
                    {lot.status !== "sold" && (
                      <button className="link" onClick={() => onList(lot)}>
                        List
                      </button>
                    )}
                    {lot.status !== "sold" && (
                      <button className="link" onClick={() => onSell(lot)}>
                        Sell
                      </button>
                    )}
                    <button className="link" onClick={() => onEdit(lot)}>
                      Edit
                    </button>
                    <button
                      className="link link--danger"
                      onClick={() => onDelete(lot)}
                      aria-label={`Delete ${lot.brand} ${lot.model}`}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
