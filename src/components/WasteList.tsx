"use client";

interface WasteRecordItem {
  id: string;
  date: string;
  amount: number;
  memo: string | null;
}

interface WasteListProps {
  records: WasteRecordItem[];
  onDeleted: () => void;
}

export function WasteList({ records, onDeleted }: WasteListProps) {
  const handleDelete = async (id: string) => {
    await fetch(`/api/waste/${id}`, { method: "DELETE" });
    onDeleted();
  };

  if (records.length === 0) {
    return (
      <p className="rounded-lg border border-neutral-800 bg-neutral-900 p-4 text-sm text-neutral-500">
        無駄遣い記録はまだありません
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-neutral-800 text-left text-neutral-500">
            <th className="px-4 py-2 font-normal">日付</th>
            <th className="px-4 py-2 font-normal">金額</th>
            <th className="px-4 py-2 font-normal">メモ</th>
            <th className="px-4 py-2" />
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id} className="border-b border-neutral-800 last:border-0">
              <td className="px-4 py-2 text-neutral-300">
                {new Date(record.date).toLocaleDateString("ja-JP")}
              </td>
              <td className="px-4 py-2 text-red-400">
                ¥{record.amount.toLocaleString("ja-JP")}
              </td>
              <td className="px-4 py-2 text-neutral-400">{record.memo ?? ""}</td>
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
    </div>
  );
}
