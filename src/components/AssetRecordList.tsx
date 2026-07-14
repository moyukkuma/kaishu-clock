"use client";

interface AssetRecordItem {
  id: string;
  date: string;
  assetAmount: number;
  profitLossAmount: number;
}

interface InvestmentAccountData {
  id: string;
  name: string;
  assetRecords: AssetRecordItem[];
}

interface AssetRecordListProps {
  accounts: InvestmentAccountData[];
  onDeleted: () => void;
}

function formatSigned(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}¥${value.toLocaleString("ja-JP", { maximumFractionDigits: 2 })}`;
}

export function AssetRecordList({ accounts, onDeleted }: AssetRecordListProps) {
  const handleDelete = async (id: string) => {
    await fetch(`/api/asset-record/${id}`, { method: "DELETE" });
    onDeleted();
  };

  const hasAnyRecord = accounts.some((a) => a.assetRecords.length > 0);
  if (!hasAnyRecord) {
    return (
      <p className="rounded-lg border border-neutral-800 bg-neutral-900 p-4 text-sm text-neutral-500">
        資産の記録はまだありません
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {accounts.map((account) => (
        <div key={account.id} className="overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900">
          <div className="border-b border-neutral-800 px-4 py-2 text-sm font-semibold text-neutral-300">
            {account.name}
          </div>
          {account.assetRecords.length === 0 ? (
            <p className="p-4 text-sm text-neutral-500">記録はまだありません</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-800 text-left text-neutral-500">
                  <th className="px-4 py-2 font-normal">日付</th>
                  <th className="px-4 py-2 font-normal">資産</th>
                  <th className="px-4 py-2 font-normal">評価損益</th>
                  <th className="px-4 py-2" />
                </tr>
              </thead>
              <tbody>
                {account.assetRecords.map((record) => (
                  <tr key={record.id} className="border-b border-neutral-800 last:border-0">
                    <td className="px-4 py-2 text-neutral-300">
                      {new Date(record.date).toLocaleDateString("ja-JP")}
                    </td>
                    <td className="px-4 py-2 text-neutral-300">
                      ¥{record.assetAmount.toLocaleString("ja-JP", { maximumFractionDigits: 2 })}
                    </td>
                    <td className={`px-4 py-2 ${record.profitLossAmount >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {formatSigned(record.profitLossAmount)}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <button
                        onClick={() => handleDelete(record.id)}
                        className="text-neutral-500 hover:text-red-400"
                      >
                        削除
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ))}
    </div>
  );
}
