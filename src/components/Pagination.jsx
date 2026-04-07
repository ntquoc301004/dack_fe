export default function Pagination({ page, onPageChange, disablePrev, disableNext }) {
  return (
    <div className="container-main mb-6 mt-1 flex items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={disablePrev}
        className="rounded border px-3 py-1 disabled:opacity-40"
      >
        Trước
      </button>
      <span className="rounded border px-3 py-1">Trang {page}</span>
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={disableNext}
        className="rounded border px-3 py-1 disabled:opacity-40"
      >
        Sau
      </button>
    </div>
  );
}
