"use client";

import { toast } from "@/lib/toast";
import { docTypeLabel } from "@/lib/docTypes";
import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  type PieceDef,
  type StockSize,
  type PackResult,
  type JobSettings,
  parseDim,
  toFraction,
  packJob,
  summarize,
  billingReport,
} from "@/lib/cuttingOptimizer";

const DEFAULT_STOCK: StockSize[] = [
  { label: "72x96", w: 72, h: 96, qty: 0 },
  { label: "84x120", w: 84, h: 120, qty: 0 },
  { label: "88.75x126.5", w: 88.75, h: 126.5, qty: 0 },
  { label: "78.5x126.5", w: 78.5, h: 126.5, qty: 0 },
];

const SEED_PIECES: PieceDef[] = [];

export default function CuttingOptimizer() {
  const [stockSizes, setStockSizes] = useState<StockSize[]>(DEFAULT_STOCK);
  const [stockChecked, setStockChecked] = useState<boolean[]>(
    DEFAULT_STOCK.map(() => true)
  );
  const [pieces, setPieces] = useState<PieceDef[]>(SEED_PIECES);
  const [kerf, setKerf] = useState("0.25");
  const [minRemnant, setMinRemnant] = useState("10");
  const [allowRotate, setAllowRotate] = useState(true);
  const [maxCutWidth, setMaxCutWidth] = useState("96");
  const [thickness, setThickness] = useState("5");
  const [results, setResults] = useState<PackResult | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [preloadDoc, setPreloadDoc] = useState<string | null>(null);
  const [loadingPieces, setLoadingPieces] = useState(false);
  const [exportingDoc, setExportingDoc] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const loadedRef = useRef(false);

  // Preload pieces from a document via ?from_document=<id>
  useEffect(() => {
    if (loadedRef.current) return;
    const fromDoc = searchParams.get("from_document");
    if (!fromDoc) return;
    loadedRef.current = true;
    setLoadingPieces(true);
    fetch(`/api/optimizer/pieces?id=${encodeURIComponent(fromDoc)}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.pieces && json.pieces.length > 0) {
          setPieces(json.pieces);
          setPreloadDoc(json.docType ?? null);
          // Clean the query param so re-navigating here starts fresh
          router.replace("/tools/cutting-optimizer");
        }
      })
      .catch(() => {
        // ignore — user can still type pieces manually
      })
      .finally(() => setLoadingPieces(false));
  }, [searchParams, router]);

  // Create a quotation with the current pieces as line items
  async function newQuotationFromPieces() {
    if (exportingDoc || pieces.length === 0) return;
    setExportingDoc(true);
    try {
      const items = pieces
        .filter(
          (p) =>
            parseDim(String(p.w)) > 0 &&
            parseDim(String(p.h)) > 0 &&
            (parseInt(String(p.qty), 10) || 0) > 0
        )
        .map((p) => ({
          description: "Glass",
          size: `${p.w} x ${p.h}`,
          hsn_code: "7005",
          qty:
            (parseDim(String(p.w)) *
              parseDim(String(p.h)) *
              (parseInt(String(p.qty), 10) || 1)) /
            144,
          unit: "sq.ft",
          rate: 0,
          actual_length: parseDim(String(p.w)),
          actual_width: parseDim(String(p.h)),
          nos: parseInt(String(p.qty), 10) || 1,
          calculated_length: parseDim(String(p.w)),
          calculated_width: parseDim(String(p.h)),
          item_type: "glass",
        }));
      if (!items.length) {
        toast.error("Add at least one valid piece first.");
        return;
      }
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doc_type: "quotation",
          doc_date: new Date().toISOString().slice(0, 10),
          // Placeholder so the draft can be created; the user picks the real
          // customer in the quotation form right after.
          bill_to_name: "New Customer",
          tax_type: "cgst_sgst",
          tax_rate: 0.18,
          status: "draft",
          items,
        }),
      });
      const json = await res.json();
      if (res.ok && json.document) {
        router.push(`/documents/${json.document.id}`);
        router.refresh();
      } else {
        toast.error(json.error || "Could not create quotation.");
      }
    } catch {
      toast.error("Could not create quotation. Check your connection.");
    } finally {
      setExportingDoc(false);
    }
  }

  // Print / PDF — uses the browser's native print dialog
  const handlePrint = useCallback(() => {
    if (!results) return;
    setExportingPdf(true);
    // Brief delay so the button text updates before the print dialog opens
    setTimeout(() => {
      window.print();
      setExportingPdf(false);
    }, 200);
  }, [results]);

  // Stock row management
  const updateStock = useCallback((i: number, field: string, value: string) => {
    setStockSizes((prev) => {
      const next = prev.map((s, j) => {
        if (j !== i) return s;
        if (field === "qty")
          return {
            ...s,
            qty: value === "" ? undefined : parseInt(value, 10) || 0,
          };
        return { ...s, [field]: value };
      });
      return next;
    });
  }, []);

  const addStock = useCallback(() => {
    setStockSizes((prev) => [...prev, { label: "", w: 0, h: 0, qty: 0 }]);
    setStockChecked((prev) => [...prev, true]);
  }, []);

  const removeStock = useCallback((i: number) => {
    setStockSizes((prev) => prev.filter((_, j) => j !== i));
    setStockChecked((prev) => prev.filter((_, j) => j !== i));
  }, []);

  // Piece row management
  const updatePiece = useCallback(
    (i: number, field: keyof PieceDef, value: string | number) => {
      setPieces((prev) => {
        const next = prev.map((p, j) =>
          j === i ? { ...p, [field]: value } : p
        );
        return next;
      });
    },
    []
  );

  const addPiece = useCallback(() => {
    setPieces((prev) => [
      ...prev,
      { label: String(prev.length + 1), w: 0, h: 0, qty: 1 },
    ]);
  }, []);

  const removePiece = useCallback((i: number) => {
    setPieces((prev) => prev.filter((_, j) => j !== i));
  }, []);

  // Pack
  const handlePack = useCallback(() => {
    const kerfVal = parseDim(kerf) || 0;
    const minRemnantVal = parseDim(minRemnant) || 0;
    const maxHorizontalCut = parseDim(maxCutWidth) || 96;

    const activeStock = stockSizes
      .filter((_, i) => stockChecked[i])
      .map((s) => ({
        ...s,
        w: parseDim(String(s.w)),
        h: parseDim(String(s.h)),
      }));

    const validStock = activeStock.filter(
      (s) => !isNaN(s.w) && !isNaN(s.h) && s.w > 0 && s.h > 0
    );

    if (!validStock.length) {
      toast.error("Check at least one valid stock size.");
      return;
    }

    const validPieces = pieces
      .map((p) => ({
        ...p,
        w: parseDim(String(p.w)),
        h: parseDim(String(p.h)),
        qty: parseInt(String(p.qty), 10) || 0,
      }))
      .filter((p) => !isNaN(p.w) && !isNaN(p.h) && p.qty > 0);

    if (!validPieces.length) {
      toast.error("Add at least one valid piece.");
      return;
    }

    const settings: JobSettings = {
      kerf: kerfVal,
      minRemnant: minRemnantVal,
      maxHorizontalCut,
      allowRotate,
    };

    const data = packJob(validPieces, validStock, settings);
    setResults(data);
  }, [
    stockSizes,
    stockChecked,
    pieces,
    kerf,
    minRemnant,
    allowRotate,
    maxCutWidth,
  ]);

  // Stats — derived via summarize()
  const summary = results ? summarize(results) : null;
  const totalStockSqFt = summary ? summary.totalStockSqFt : 0;

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-brand-500 mb-1">
          Two-stage guillotine · Multi-sheet · Waste re-nesting
        </p>
        <h1 className="page-title">Glass Cutting Optimizer</h1>
        <p className="page-subtitle max-w-2xl">
          Two-stage guillotine packing — cuts go edge-to-edge for manual
          cutting. Fits remaining pieces into every leftover strip before
          calling it waste. What&apos;s left is split into{" "}
          <span className="text-amber-600 font-semibold">remnant</span> (still
          usable) and <span className="text-red-600 font-semibold">scrap</span>.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-5">
        {/* ── Left Panel ── */}
        <div className="space-y-5">
          {/* Stock sizes */}
          <div className="card p-5">
            <h2 className="label mb-4 flex items-center gap-2">
              Stock sizes{" "}
              <span className="font-normal normal-case tracking-normal text-slate-400 text-[11px]">
                check the ones available for this job
              </span>
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="uppercase tracking-wide bg-slate-50/80 text-slate-500 text-[10px]">
                    <th className="text-left p-2 w-8">On</th>
                    <th className="text-left p-2">Label</th>
                    <th className="text-left p-2">W</th>
                    <th className="text-left p-2">H</th>
                    <th className="text-left p-2" style={{ width: 50 }}>
                      Qty
                    </th>
                    <th className="w-8"></th>
                  </tr>
                </thead>
                <tbody>
                  {stockSizes.map((s, i) => (
                    <tr key={i} className="border-b border-slate-100">
                      <td className="p-2">
                        <input
                          type="checkbox"
                          checked={stockChecked[i]}
                          onChange={(e) =>
                            setStockChecked((prev) => {
                              const next = [...prev];
                              next[i] = e.target.checked;
                              return next;
                            })
                          }
                          className="accent-brand-500 w-4 h-4"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          className="input !min-h-[30px] !py-1.5 !px-2 !rounded-lg text-xs"
                          value={s.label}
                          onChange={(e) =>
                            updateStock(i, "label", e.target.value)
                          }
                        />
                      </td>
                      <td className="p-2">
                        <input
                          className="input !min-h-[30px] !py-1.5 !px-2 !rounded-lg text-xs font-mono"
                          value={s.w || ""}
                          onChange={(e) => updateStock(i, "w", e.target.value)}
                        />
                      </td>
                      <td className="p-2">
                        <input
                          className="input !min-h-[30px] !py-1.5 !px-2 !rounded-lg text-xs font-mono"
                          value={s.h || ""}
                          onChange={(e) => updateStock(i, "h", e.target.value)}
                        />
                      </td>
                      <td className="p-2">
                        <input
                          className="input !min-h-[30px] !py-1 !px-2 !rounded-lg text-xs font-mono w-10"
                          value={s.qty ?? ""}
                          placeholder="∞"
                          onChange={(e) =>
                            updateStock(i, "qty", e.target.value)
                          }
                        />
                      </td>
                      <td className="p-2">
                        <button
                          onClick={() => removeStock(i)}
                          className="text-red-500 hover:text-red-700 text-lg leading-none"
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              onClick={addStock}
              className="mt-3 w-full border border-dashed border-slate-300 text-brand-600 font-mono text-xs py-2 rounded-lg hover:border-brand-500 transition"
            >
              + Add stock size
            </button>

            <div className="mt-4">
              <label className="label">Glass thickness (mm)</label>
              <select
                className="input !min-h-[38px] !py-1.5"
                value={thickness}
                onChange={(e) => setThickness(e.target.value)}
              >
                {[3.5, 4, 5, 6, 8, 10, 12].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Cutting settings */}
          <div className="card p-5">
            <h2 className="label mb-4">Cutting settings</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Kerf / trim (in)</label>
                <input
                  className="input !min-h-[38px] !py-1.5 font-mono"
                  value={kerf}
                  onChange={(e) => setKerf(e.target.value)}
                />
              </div>
              <div>
                <label className="label">Min. usable remnant (in)</label>
                <input
                  className="input !min-h-[38px] !py-1.5 font-mono"
                  value={minRemnant}
                  onChange={(e) => setMinRemnant(e.target.value)}
                />
              </div>
            </div>
            <label className="flex items-center gap-2 mt-3 text-sm text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={allowRotate}
                onChange={(e) => setAllowRotate(e.target.checked)}
                className="accent-brand-500 w-4 h-4"
              />
              Allow rotating pieces 90°
            </label>

            <div className="mt-3">
              <label className="label">Max cut width (in) — table limit</label>
              <input
                className="input !min-h-[38px] !py-1.5 font-mono"
                value={maxCutWidth}
                onChange={(e) => setMaxCutWidth(e.target.value)}
                placeholder="96"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Stock sheets exceeding this width will be rotated or skipped.
              </p>
            </div>
          </div>

          {/* Cut list */}
          <div className="card p-5">
            <h2 className="label mb-4">Cut list</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="uppercase tracking-wide bg-slate-50/80 text-slate-500 text-[10px]">
                    <th className="text-left p-2">#</th>
                    <th className="text-left p-2">Width</th>
                    <th className="text-left p-2">Height</th>
                    <th className="text-left p-2">Qty</th>
                    <th className="w-8"></th>
                  </tr>
                </thead>
                <tbody>
                  {pieces.map((p, i) => (
                    <tr key={i} className="border-b border-slate-100">
                      <td className="p-2">
                        <input
                          className="input !min-h-[30px] !py-1 !px-2 !rounded-lg text-xs w-10"
                          value={p.label}
                          onChange={(e) =>
                            updatePiece(i, "label", e.target.value)
                          }
                        />
                      </td>
                      <td className="p-2">
                        <input
                          className="input !min-h-[30px] !py-1 !px-2 !rounded-lg text-xs font-mono"
                          value={p.w || ""}
                          placeholder="e.g. 74 7/8"
                          onChange={(e) => updatePiece(i, "w", e.target.value)}
                        />
                      </td>
                      <td className="p-2">
                        <input
                          className="input !min-h-[30px] !py-1 !px-2 !rounded-lg text-xs font-mono"
                          value={p.h || ""}
                          placeholder="e.g. 28 9/16"
                          onChange={(e) => updatePiece(i, "h", e.target.value)}
                        />
                      </td>
                      <td className="p-2">
                        <input
                          className="input !min-h-[30px] !py-1 !px-2 !rounded-lg text-xs font-mono w-14"
                          value={p.qty || ""}
                          onChange={(e) =>
                            updatePiece(i, "qty", e.target.value)
                          }
                        />
                      </td>
                      <td className="p-2">
                        <button
                          onClick={() => removePiece(i)}
                          className="text-red-500 hover:text-red-700 text-lg leading-none"
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              onClick={addPiece}
              className="mt-3 w-full border border-dashed border-slate-300 text-brand-600 font-mono text-xs py-2 rounded-lg hover:border-brand-500 transition"
            >
              + Add piece
            </button>
          </div>

          {loadingPieces && (
            <div className="card p-4 text-sm text-slate-500 flex items-center gap-2">
              <svg
                className="animate-spin h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Loading pieces from document…
            </div>
          )}
          {preloadDoc && (
            <div className="bg-brand-50 border border-brand-200 text-brand-800 text-sm rounded-xl px-4 py-3">
              Pieces loaded from the {docTypeLabel(preloadDoc)}. Adjust the cut
              list as needed, then pack.
            </div>
          )}

          <button
            onClick={handlePack}
            className="btn-primary w-full text-base py-3"
          >
            Pack sheets
          </button>

          <button
            onClick={newQuotationFromPieces}
            disabled={exportingDoc}
            className="btn-secondary w-full text-sm py-2.5"
          >
            {exportingDoc ? "Creating…" : "New quotation from pieces"}
          </button>
        </div>

        {/* ── Right Panel – Results ── */}
        <div ref={resultsRef}>
          {!results ? (
            <div className="card p-10 text-center text-slate-400 text-sm border-dashed">
              Set your stock sizes and cut list, then click Pack sheets.
            </div>
          ) : (
            <div className="space-y-5">
              {/* Warnings */}
              {results.skippedStock && results.skippedStock.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 text-amber-700 p-3 rounded-xl text-sm">
                  {results.skippedStock.length} stock size(s) exceed the max cut
                  width and were skipped:{" "}
                  {results.skippedStock
                    .map(
                      (s) =>
                        `${s.label} (${toFraction(s.w)}×${toFraction(s.h)})`
                    )
                    .join(", ")}
                </div>
              )}
              {results.tooBig.length > 0 && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-sm">
                  {results.tooBig.length} piece(s) don&apos;t fit any checked
                  stock size and were skipped:{" "}
                  {results.tooBig
                    .map(
                      (p) =>
                        `${p.label} (${toFraction(p.w)}×${toFraction(p.h)})`
                    )
                    .join(", ")}
                </div>
              )}
              {results.unplaced.length > 0 && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-sm">
                  {results.unplaced.length} piece instance(s) could not be
                  placed after 400 sheets — check inputs.
                </div>
              )}

              {results.sheets.length === 0 ? (
                <div className="card p-10 text-center text-slate-400 text-sm border-dashed">
                  Nothing packed yet — check stock sizes and cut list.
                </div>
              ) : (
                <>
                  {/* Stats cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <StatCard num={summary!.sheetsUsed} label="Sheets used" />
                    <StatCard
                      num={`${summary!.yieldPct.toFixed(1)}%`}
                      label="Yield (used area)"
                      color="good"
                    />
                    <StatCard
                      num={`${summary!.remnantPct.toFixed(1)}%`}
                      label="Reusable remnant"
                      color="warn"
                    />
                    <StatCard
                      num={`${summary!.scrapPct.toFixed(1)}%`}
                      label="True scrap"
                      color="bad"
                    />
                  </div>

                  {/* Material summary */}
                  <div className="card p-5">
                    <h2 className="label mb-3 flex items-center gap-2">
                      Material summary{" "}
                      <span className="font-normal normal-case tracking-normal text-slate-400 text-[11px]">
                        nos &amp; sq ft actually cut from the sheets
                      </span>
                    </h2>
                    <table className="w-full text-xs remnants-table">
                      <thead>
                        <tr className="uppercase tracking-wide bg-slate-50/80 text-slate-500 text-[10px]">
                          <th className="text-left p-2"></th>
                          <th className="text-left p-2">Nos</th>
                          <th className="text-left p-2">Sq ft</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          [
                            "Sheets consumed",
                            summary!.sheetsUsed,
                            summary!.totalStockSqFt.toFixed(1),
                          ],
                          [
                            "Cut (pieces placed)",
                            summary!.cutNos,
                            summary!.cutSqFt.toFixed(1),
                          ],
                          [
                            "Remnant (usable offcut)",
                            summary!.remnantNos,
                            summary!.remnantSqFt.toFixed(1),
                          ],
                          [
                            "Scrap (true waste)",
                            summary!.scrapNos,
                            summary!.scrapSqFt.toFixed(1),
                          ],
                        ].map(([lbl, nos, sqft]) => (
                          <tr
                            key={String(lbl)}
                            className="border-b border-slate-100"
                          >
                            <td className="p-2 text-sm">{String(lbl)}</td>
                            <td className="p-2 font-mono text-sm">{nos}</td>
                            <td className="p-2 font-mono text-sm">{sqft}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Client billing */}
                  <div className="card p-5">
                    <h2 className="label mb-3 flex items-center gap-2">
                      Client billing{" "}
                      <span className="font-normal normal-case tracking-normal text-slate-400 text-[11px]">
                        chargeable size — under 24&quot; rounds to nearest
                        3&quot;, 24&quot;+ rounds to nearest 6&quot;
                      </span>
                    </h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs remnants-table">
                        <thead>
                          <tr className="uppercase tracking-wide bg-slate-50/80 text-slate-500 text-[10px]">
                            <th className="text-left p-2">#</th>
                            <th className="text-left p-2">Actual size</th>
                            <th className="text-left p-2">Billed size</th>
                            <th className="text-left p-2">Qty</th>
                            <th className="text-left p-2">Actual sq ft</th>
                            <th className="text-left p-2">Billed sq ft</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(() => {
                            const report = billingReport(
                              pieces
                                .map((p) => ({
                                  label: p.label,
                                  w: parseDim(String(p.w)),
                                  h: parseDim(String(p.h)),
                                  qty: parseInt(String(p.qty), 10) || 0,
                                }))
                                .filter(
                                  (p) => !isNaN(p.w) && !isNaN(p.h) && p.qty > 0
                                )
                            );
                            return [
                              ...report.rows.map((r) => (
                                <tr
                                  key={r.label}
                                  className="border-b border-slate-100"
                                >
                                  <td className="p-2 text-sm">{r.label}</td>
                                  <td className="p-2 font-mono text-sm">
                                    {toFraction(r.w)} × {toFraction(r.h)}
                                  </td>
                                  <td className="p-2 font-mono text-sm">
                                    {r.billedW}&quot; × {r.billedH}&quot;
                                  </td>
                                  <td className="p-2 font-mono text-sm">
                                    {r.qty}
                                  </td>
                                  <td className="p-2 font-mono text-sm">
                                    {r.actualSqFt.toFixed(2)}
                                  </td>
                                  <td className="p-2 font-mono text-sm">
                                    {r.billedSqFt.toFixed(2)}
                                  </td>
                                </tr>
                              )),
                              <tr key="total" className="font-semibold">
                                <td
                                  colSpan={4}
                                  className="p-2 text-right text-sm"
                                >
                                  TOTAL
                                </td>
                                <td className="p-2 font-mono text-sm">
                                  {report.totals.actualSqFt.toFixed(1)}
                                </td>
                                <td className="p-2 font-mono text-sm">
                                  {report.totals.billedSqFt.toFixed(1)}
                                </td>
                              </tr>,
                            ];
                          })()}
                        </tbody>
                      </table>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">
                      Billed sq ft is what the customer is charged for; sheet sq
                      ft consumed ({totalStockSqFt.toFixed(1)} sq ft) is what it
                      actually cost in material — the gap between those two,
                      minus scrap, is margin plus remnant kept for future jobs.
                    </p>
                  </div>

                  {/* Sheet visualizations */}
                  {results.sheets.map((s, si) => {
                    // Always render with the longer dimension horizontal
                    const sheetW = s.stock.w;
                    const sheetH = s.stock.h;
                    const flip = sheetH > sheetW;
                    const dispW = flip ? sheetH : sheetW;
                    const dispH = flip ? sheetW : sheetH;
                    const maxW = 720,
                      maxH = 480;
                    const scale = Math.min(maxW / dispW, maxH / dispH);
                    const svgW = dispW * scale;
                    const svgH = dispH * scale;

                    // Helper: transform a coordinate from algorithm space to display space
                    const tx = (x: number, y: number, w: number, h: number) =>
                      flip ? { x: y, y: x, w: h, h: w } : { x, y, w, h };

                    return (
                      <div key={si} className="card overflow-hidden">
                        <div className="flex justify-between items-center px-5 pt-4 pb-2">
                          <span className="text-xs font-mono text-slate-500">
                            SHEET {si + 1} ·{" "}
                            <b className="text-slate-700">
                              {s.stock.label ||
                                `${toFraction(sheetW)} × ${toFraction(sheetH)}`}
                            </b>{" "}
                            ({toFraction(sheetW)} × {toFraction(sheetH)})
                          </span>
                          <span className="text-xs font-mono text-slate-500">
                            {((s.usedArea / (sheetW * sheetH)) * 100).toFixed(
                              1
                            )}
                            % used
                          </span>
                        </div>
                        <svg
                          viewBox={`0 0 ${svgW} ${svgH}`}
                          className="w-full bg-white"
                          style={{
                            aspectRatio: `${svgW}/${svgH}`,
                            maxHeight: maxH,
                          }}
                        >
                          {/* Sheet outline */}
                          <rect
                            x={0}
                            y={0}
                            width={svgW}
                            height={svgH}
                            fill="#f8fafc"
                            stroke="#94a3b8"
                            strokeWidth="1.5"
                          />

                          {/* Placed pieces */}
                          {s.shelves.map((shelf) =>
                            shelf.items.map((it) => {
                              const d = tx(it.x, it.y, it.w, it.h);
                              const rx = d.x * scale,
                                ry = d.y * scale,
                                rw = d.w * scale,
                                rh = d.h * scale;
                              const fontSize = Math.max(
                                7,
                                Math.min(13, rh * 0.28, rw * 0.16)
                              );
                              const dimFontSize = Math.max(
                                6,
                                Math.min(10, rh * 0.2, rw * 0.12)
                              );
                              // Monospace glyphs are ~0.62em wide; draw text only
                              // when the whole string fits, else it clips mid-glyph.
                              const labelText = `#${it.label ?? ""}`;
                              const dimText = `${toFraction(it.w)}×${toFraction(it.h)}`;
                              const showLabel =
                                labelText.length * fontSize * 0.62 <= rw - 4;
                              const showDim =
                                rh > 18 &&
                                dimText.length * dimFontSize * 0.62 <= rw - 4;
                              return (
                                <g key={it.id}>
                                  <rect
                                    x={rx}
                                    y={ry}
                                    width={rw}
                                    height={rh}
                                    fill="rgba(14,165,233,0.12)"
                                    stroke="#0e7490"
                                    strokeWidth="1"
                                  />
                                  {showLabel && (
                                    <text
                                      x={rx + rw / 2}
                                      y={
                                        showDim
                                          ? ry + rh / 2 - 4
                                          : ry + rh / 2 + fontSize * 0.35
                                      }
                                      textAnchor="middle"
                                      fill="#1e293b"
                                      fontFamily="monospace"
                                      fontSize={fontSize}
                                      fontWeight="600"
                                    >
                                      {labelText}
                                    </text>
                                  )}
                                  {showDim && (
                                    <text
                                      x={rx + rw / 2}
                                      y={ry + rh / 2 + 12}
                                      textAnchor="middle"
                                      fill="#64748b"
                                      fontFamily="monospace"
                                      fontSize={dimFontSize}
                                    >
                                      {dimText}
                                    </text>
                                  )}
                                </g>
                              );
                            })
                          )}

                          {/* Waste areas */}
                          {s.waste.map((w, wi) => {
                            const d = tx(w.x, w.y, w.w, w.h);
                            const rx = d.x * scale,
                              ry = d.y * scale,
                              rw = d.w * scale,
                              rh = d.h * scale;
                            const isRemnant = w.kind === "remnant";
                            const labelText = `${w.kind!.toUpperCase()} ${toFraction(w.w)}×${toFraction(w.h)} (${((w.w * w.h) / 144).toFixed(1)} sf)`;
                            const shortText = `${toFraction(w.w)}×${toFraction(w.h)}`;
                            const color = isRemnant ? "#d97706" : "#dc2626";
                            return (
                              <g key={wi}>
                                <rect
                                  x={rx}
                                  y={ry}
                                  width={rw}
                                  height={rh}
                                  fill={
                                    isRemnant
                                      ? "rgba(217,119,6,0.06)"
                                      : "rgba(220,38,38,0.06)"
                                  }
                                  stroke={color}
                                  strokeWidth={isRemnant ? 1.5 : 1}
                                  strokeDasharray={isRemnant ? "5,3" : "2,2"}
                                />
                                {rw >= rh && rw > 26 ? (
                                  <text
                                    x={rx + rw / 2}
                                    y={ry + rh / 2}
                                    textAnchor="middle"
                                    dominantBaseline="central"
                                    fill={color}
                                    fontFamily="monospace"
                                    fontWeight="600"
                                    fontSize={
                                      rw > labelText.length * 5.4
                                        ? "9"
                                        : Math.max(
                                            6,
                                            Math.min(
                                              9,
                                              rw / (shortText.length * 0.62)
                                            )
                                          )
                                    }
                                  >
                                    {rw > labelText.length * 5.4
                                      ? labelText
                                      : shortText}
                                  </text>
                                ) : rh > rw && rh > 26 ? (
                                  <text
                                    x={rx + rw / 2}
                                    y={ry + rh / 2}
                                    textAnchor="middle"
                                    dominantBaseline="central"
                                    fill={color}
                                    fontFamily="monospace"
                                    fontWeight="600"
                                    transform={`rotate(-90 ${rx + rw / 2} ${ry + rh / 2})`}
                                    fontSize={
                                      rh > labelText.length * 5.4
                                        ? "9"
                                        : Math.max(
                                            6,
                                            Math.min(
                                              9,
                                              rh / (shortText.length * 0.62)
                                            )
                                          )
                                    }
                                  >
                                    {rh > labelText.length * 5.4
                                      ? labelText
                                      : shortText}
                                  </text>
                                ) : (
                                  <text
                                    x={rx + 1}
                                    y={ry + 1}
                                    textAnchor="start"
                                    dominantBaseline="hanging"
                                    fill={color}
                                    fontFamily="monospace"
                                    fontSize="6.5"
                                  >
                                    {shortText}
                                  </text>
                                )}
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                    );
                  })}

                  {/* Offcut summary */}
                  {(() => {
                    const allRemnants: {
                      w: number;
                      h: number;
                      kind: string;
                      sheet: number;
                      stockLabel: string;
                    }[] = [];
                    results.sheets.forEach((s, si) =>
                      s.waste.forEach((w) =>
                        allRemnants.push({
                          ...w,
                          kind: w.kind || "scrap",
                          sheet: si + 1,
                          stockLabel: s.stock.label,
                        })
                      )
                    );
                    if (!allRemnants.length) return null;
                    allRemnants.sort((a, b) => b.w * b.h - a.w * a.h);
                    return (
                      <div className="card p-5">
                        <h2 className="label mb-3">Offcut summary</h2>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs remnants-table">
                            <thead>
                              <tr className="uppercase tracking-wide bg-slate-50/80 text-slate-500 text-[10px]">
                                <th className="text-left p-2">Sheet</th>
                                <th className="text-left p-2">Size</th>
                                <th className="text-left p-2">Area</th>
                                <th className="text-left p-2">Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {allRemnants.map((r, i) => (
                                <tr
                                  key={i}
                                  className="border-b border-slate-100"
                                >
                                  <td className="p-2 text-sm">
                                    #{r.sheet} ({r.stockLabel || ""})
                                  </td>
                                  <td className="p-2 font-mono text-sm">
                                    {toFraction(r.w)} × {toFraction(r.h)}
                                  </td>
                                  <td className="p-2 font-mono text-sm">
                                    {((r.w * r.h) / 144).toFixed(1)} sq ft
                                  </td>
                                  <td className="p-2">
                                    <span
                                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                                        r.kind === "remnant"
                                          ? "bg-amber-100 text-amber-700"
                                          : "bg-red-100 text-red-700"
                                      }`}
                                    >
                                      {r.kind}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Print / PDF */}
                  <button
                    onClick={handlePrint}
                    disabled={exportingPdf}
                    className="btn-primary w-full text-base py-3"
                  >
                    {exportingPdf
                      ? "Opening print dialog..."
                      : "Print / Save PDF"}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  num,
  label,
  color,
}: {
  num: number | string;
  label: string;
  color?: "good" | "warn" | "bad";
}) {
  const colorClass =
    color === "good"
      ? "text-emerald-600"
      : color === "warn"
        ? "text-amber-600"
        : color === "bad"
          ? "text-red-600"
          : "text-slate-800";
  return (
    <div className="card p-4">
      <div className={`text-2xl font-bold font-mono ${colorClass}`}>{num}</div>
      <div className="text-[11px] uppercase tracking-wide text-slate-500 mt-1">
        {label}
      </div>
    </div>
  );
}
