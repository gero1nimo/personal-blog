import Pagination from "../ui/Pagination";

// Yeniden kullanılabilir, sayfalı tablo. Kolonlar { key, label, render?, className?, hideOnMobile? } biçiminde verilir.
// Mobilde tablo yatay kaydırılır; hideOnMobile kolonları küçük ekranda gizlenir.
const DataTable = ({
  columns = [],
  rows = [],
  loading = false,
  emptyText = "Kayıt bulunamadı.",
  page = 1,
  pages = 1,
  total = 0,
  onPageChange,
  renderActions,
  title,
  toolbar,
}) => {
  const colCount = columns.length + (renderActions ? 1 : 0);
  const cellHide = (col) => (col.hideOnMobile ? "hidden md:table-cell" : "");

  return (
    <section className="bg-surface-container border border-outline-variant overflow-hidden">
      {title || toolbar ? (
        <div className="px-4 py-2 bg-surface-container-low border-b border-outline-variant flex flex-wrap items-center justify-between gap-2 text-outline font-mono text-label-mono-xs">
          <div>{title}</div>
          {toolbar}
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-outline-variant bg-surface-container-lowest text-outline font-mono text-label-mono uppercase">
              {columns.map((col) => (
                <th key={col.key} scope="col" className={`py-3 px-4 font-semibold ${col.className ?? ""} ${cellHide(col)}`}>
                  {col.label}
                </th>
              ))}
              {renderActions ? (
                <th scope="col" className="py-3 px-4 font-semibold text-right">
                  İşlemler
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/60 text-body-md text-on-surface">
            {loading ? (
              // Yükleme iskeleti (tasarımdaki "loading skeleton" varyantı)
              Array.from({ length: 4 }, (_, i) => (
                <tr key={`sk-${i}`} aria-hidden="true">
                  <td colSpan={colCount} className="py-3 px-4">
                    <div className="flex items-center gap-4 animate-pulse">
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3 bg-surface-container-highest w-3/4"></div>
                        <div className="h-2 bg-surface-container-high w-1/3"></div>
                      </div>
                      <div className="w-16 h-5 bg-surface-container-highest"></div>
                      <div className="w-20 h-5 bg-surface-container-high hidden sm:block"></div>
                    </div>
                  </td>
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={colCount} className="px-4 py-12 text-center font-mono text-label-mono text-outline">
                  // {emptyText}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  className="group hover:bg-surface-container-high transition-colors shadow-[inset_2px_0_0_0_transparent] hover:shadow-[inset_2px_0_0_0_var(--color-brand-accent)]"
                >
                  {columns.map((col) => (
                    <td key={col.key} className={`py-3.5 px-4 align-middle ${cellHide(col)}`}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                  {renderActions ? (
                    <td className="py-3.5 px-4 text-right whitespace-nowrap align-middle">{renderActions(row)}</td>
                  ) : null}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="p-4 border-t border-outline-variant bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-label-mono">
        <span className="text-outline">
          TOPLAM: <span className="text-brand-accent font-semibold">{total}</span> KAYIT
          <span className="mx-2 text-outline-variant">/</span>
          SAYFA {page} / {Math.max(pages, 1)}
        </span>
        <Pagination
          page={page}
          pages={pages}
          onChange={(p) => onPageChange?.(p)}
          prevLabel="Önceki sayfa"
          nextLabel="Sonraki sayfa"
          navLabel="Sayfalama"
        />
      </div>
    </section>
  );
};

export default DataTable;
