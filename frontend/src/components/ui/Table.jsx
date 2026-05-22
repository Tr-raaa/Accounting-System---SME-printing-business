export default function Table({ columns, data, keyField = 'id', onRowClick }) {
  if (!data?.length) return null;

  return (
    <div className="overflow-x-auto -mx-2">
      <table className="w-full min-w-[640px]">
        <thead>
          <tr className="border-b border-primary/10">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`text-left text-xs font-semibold uppercase tracking-wider text-teal/80 py-3 px-4 ${col.className || ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr
              key={row[keyField]}
              onClick={() => onRowClick?.(row)}
              className={`
                border-b border-primary/5 last:border-0
                transition-colors duration-150
                ${onRowClick ? 'cursor-pointer hover:bg-cream/50' : ''}
              `}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`py-3.5 px-4 text-sm text-primary ${col.className || ''}`}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
