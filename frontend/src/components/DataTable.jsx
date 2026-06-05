const DataTable = ({ headers, rows }) => (
  <div className="overflow-x-auto rounded-2xl border border-tealbrand-100 bg-white/90">
    <table className="min-w-full text-left text-sm">
      <thead className="bg-tealbrand-50 text-xs uppercase tracking-[0.2em] text-tealbrand-700">
        <tr>
          {headers.map((header) => (
            <th key={header} className="px-4 py-3">
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index} className="border-t border-tealbrand-100/60">
            {row.map((cell, cellIndex) => (
              <td key={cellIndex} className="px-4 py-3 text-slate-700">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default DataTable;
