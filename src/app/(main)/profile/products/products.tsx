"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { MealHeader, Spinner, primaryButton, secondaryButton } from "@/components/meals/MealFoods";
import { ProductFields, isValidProduct, servingSummary } from "@/components/meals/ProductPicker";
import { type Product, deleteProduct, listProducts, saveProduct } from "@/lib/data/products";
import type { ProductInfo } from "@/lib/meals/products";
import { Emoji } from "@/components/shared/Emoji";

function toInfo(product: Product): ProductInfo {
  return {
    name: product.name,
    servingGrams: product.servingGrams,
    unitName: product.unitName ?? null,
    unitsPerServing: product.unitsPerServing ?? null,
    calories: product.calories,
    protein: product.protein,
    carbs: product.carbs,
    fat: product.fat,
  };
}

/** "Mis productos": the packaged products saved from labels, to correct or delete. */
export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listProducts()
      .then((items) => !cancelled && setProducts(items))
      .catch(() => !cancelled && setLoadError(true));
    return () => {
      cancelled = true;
    };
  }, []);

  async function reload() {
    setOpenId(null);
    setProducts(await listProducts().catch(() => products ?? []));
  }

  return (
    <div className="min-h-dvh bg-zinc-950 flex flex-col pb-32 lg:pb-12 mx-auto w-full max-w-lg lg:max-w-2xl">
      <MealHeader title="Mis productos" subtitle="Productos empacados guardados desde su tabla nutricional" onBack={() => router.push("/profile/settings")} />

      <div className="px-5 flex flex-col gap-2">
        {loadError ? (
          <p className="rounded-3xl border border-zinc-800/60 bg-zinc-900/60 p-5 text-sm text-zinc-400">
            No pudimos cargar tus productos. Revisa tu conexión e intenta de nuevo.
          </p>
        ) : products === null ? (
          <div className="flex flex-col gap-2 animate-pulse" aria-hidden>
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[68px] rounded-2xl bg-zinc-900/60" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-zinc-800/60 bg-zinc-900/60 p-6 text-center">
            <Emoji emoji="📦" size={48} />
            <p className="text-base font-bold text-white">Aún no tienes productos</p>
            <p className="text-sm leading-relaxed text-zinc-400">
              Al registrar una comida, en “Agregar alimento” toca{" "}
              <span className="font-semibold text-zinc-200">Foto de la tabla nutricional</span>: el producto se guarda
              aquí con los valores exactos del empaque.
            </p>
          </div>
        ) : (
          products.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              open={openId === product.id}
              onToggle={() => setOpenId(openId === product.id ? null : product.id)}
              onChanged={reload}
            />
          ))
        )}
      </div>
    </div>
  );
}

function ProductRow({
  product,
  open,
  onToggle,
  onChanged,
}: {
  product: Product;
  open: boolean;
  onToggle: () => void;
  onChanged: () => void;
}) {
  const [draft, setDraft] = useState<ProductInfo>(() => toInfo(product));
  const [busy, setBusy] = useState<"saving" | "deleting" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(kind: "saving" | "deleting", action: () => Promise<void>) {
    setBusy(kind);
    setError(null);
    try {
      await action();
      onChanged();
    } catch {
      setError("No pudimos guardar el cambio. Revisa tu conexión e intenta de nuevo.");
      setBusy(null);
    }
  }

  return (
    <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/60">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-zinc-100">{product.name}</span>
          <span className="block text-xs text-zinc-500">{servingSummary(product)}</span>
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={`shrink-0 text-zinc-500 transition-transform ${open ? "rotate-90" : ""}`}
        >
          <path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-4 border-t border-zinc-800/60 px-4 pb-4 pt-4">
              <ProductFields value={draft} onChange={setDraft} />
              {error && (
                <p className="text-sm text-red-400" role="alert">
                  {error}
                </p>
              )}
              <button
                type="button"
                className={primaryButton}
                disabled={!isValidProduct(draft) || busy !== null}
                onClick={() => run("saving", () => saveProduct(draft, product.id))}
              >
                {busy === "saving" && <Spinner />}
                {busy === "saving" ? "Guardando…" : "Guardar cambios"}
              </button>
              {confirmDelete ? (
                <div className="flex gap-2">
                  <button type="button" className={secondaryButton} onClick={() => setConfirmDelete(false)}>
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => run("deleting", () => deleteProduct(product.id))}
                    className="w-full py-3.5 rounded-2xl bg-red-500 text-white font-semibold text-sm hover:bg-red-400 disabled:opacity-40 flex items-center justify-center gap-2"
                  >
                    {busy === "deleting" && <Spinner className="h-4 w-4" />}
                    Eliminar producto
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="w-full rounded-2xl py-2.5 text-sm font-semibold text-red-400 hover:bg-red-500/10"
                >
                  Eliminar
                </button>
              )}
              <p className="text-xs text-zinc-500">
                Las comidas que ya registraste con este producto no cambian.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
