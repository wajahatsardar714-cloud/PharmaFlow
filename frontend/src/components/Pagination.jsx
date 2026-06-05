const Pagination = ({ page, totalPages, onPageChange }) => (
  <div className="flex items-center justify-end gap-2 text-sm">
    <button
      className="rounded-lg border border-tealbrand-200 px-3 py-1 text-tealbrand-700 disabled:opacity-50"
      disabled={page <= 1}
      onClick={() => onPageChange(page - 1)}
      type="button"
    >
      Prev
    </button>
    <span className="text-slate-500">
      Page {page} of {totalPages}
    </span>
    <button
      className="rounded-lg border border-tealbrand-200 px-3 py-1 text-tealbrand-700 disabled:opacity-50"
      disabled={page >= totalPages}
      onClick={() => onPageChange(page + 1)}
      type="button"
    >
      Next
    </button>
  </div>
);

export default Pagination;
