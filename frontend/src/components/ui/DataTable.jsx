import { Inbox } from 'lucide-react';

export default function DataTable({
  columns = [],
  data,
  rows,
  empty,
  emptyMessage = 'Belum ada data.',
}) {
  const items = rows ?? data ?? [];
  const emptyText = empty ?? emptyMessage;

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={column.key || index}>{column.label}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {items.length > 0 ? (
            items.map((item, rowIndex) => (
              <tr key={item.id ?? item.kode ?? rowIndex}>
                {columns.map((column, colIndex) => (
                  <td key={column.key || colIndex}>
                    {column.render
                      ? column.render(item)
                      : item[column.key]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length || 1}>
                <div className="table-empty">
                  <Inbox size={26} />
                  <span>{emptyText}</span>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
