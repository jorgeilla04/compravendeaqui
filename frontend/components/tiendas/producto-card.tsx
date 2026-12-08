"use client";

import {
  ArrowRight,
  Check,
  Clock,
  MessageCircle,
  Minus,
  Plus,
  Tag,
  Truck,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { GuiaTalles } from "@/components/tiendas/guia-talles";
import { ProductoIlustracion } from "@/components/tiendas/producto-ilustracion";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/form";
import { MAX_CANTIDAD, useCart } from "@/lib/tiendas/cart";
import { precioDe } from "@/lib/tiendas/precios";
import { pesosLabel } from "@/lib/tiendas/cotizar";
import type { GrupoDetalle, Producto } from "@/lib/tiendas/types";

const stepper =
  "inline-flex size-11 items-center justify-center rounded-input border border-border bg-card text-foreground transition-colors duration-200 hover:border-primary disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ProductoCard({
  grupo,
  producto,
  opcionLabel,
  whatsappUrl,
  demoras,
}: {
  grupo: GrupoDetalle;
  producto: Producto;
  opcionLabel: string;
  whatsappUrl?: string;
  /** Tiendas con stock: cuánto tarda lo que está en stock y lo que no. */
  demoras?: { stock: string; pedido: string } | null;
}) {
  const { add, tienda } = useCart();
  const tieneOpciones = producto.opciones.length > 0;
  const [opcion, setOpcion] = React.useState(
    producto.opciones.length === 1 ? producto.opciones[0] : "",
  );
  const [cantidad, setCantidad] = React.useState(1);
  const [error, setError] = React.useState<string | null>(null);
  const [added, setAdded] = React.useState<string | null>(null);
  const id = `producto-${producto.slug}`;
  const nombre = producto.nombre.toLowerCase();
  // Precio del talle elegido; sin talle, el más económico ("desde").
  const precio = precioDe(producto, opcion || null);
  const consultar = Boolean(opcion) && precio === null;
  const desde =
    !opcion &&
    producto.precio_desde != null &&
    Object.keys(producto.precios_talle ?? {}).length > 0;
  const precioMostrado = opcion
    ? precio
    : (producto.precio_desde ?? producto.precio);
  const consultaUrl = whatsappUrl
    ? `${whatsappUrl.split("?")[0]}?text=${encodeURIComponent(
        `Hola, quiero consultar el precio de ${producto.nombre} ${opcionLabel.toLowerCase()} ${opcion} de ${grupo.nombre}.`,
      )}`
    : null;

  function handleAdd() {
    if (tieneOpciones && !opcion) {
      setError(`Elegí ${opcionLabel.toLowerCase()}.`);
      return;
    }
    if (precio === null) return;
    setError(null);
    add({
      grupo: grupo.slug,
      grupoNombre: grupo.nombre,
      color1: grupo.color1,
      color2: grupo.color2,
      producto: producto.slug,
      productoNombre: producto.nombre,
      tipo: producto.tipo,
      fotoUrl: producto.foto_url,
      opcion: tieneOpciones ? opcion : null,
      cantidad,
      precio: Number(precio),
      enStock: Boolean(producto.en_stock),
    });
    setAdded(
      `Agregaste ${cantidad} ${nombre}${
        tieneOpciones ? ` ${opcionLabel.toLowerCase()} ${opcion}` : ""
      }.`,
    );
    setCantidad(1);
  }

  return (
    <li
      id={id}
      className="flex scroll-mt-24 flex-col overflow-hidden rounded-card border border-border bg-card target:ring-2 target:ring-primary"
    >
      <div className="flex h-36 items-center justify-center bg-muted p-3 sm:aspect-[4/3] sm:h-auto sm:p-4">
        {producto.foto_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- foto del bucket
          <img
            src={producto.foto_url}
            alt={`${producto.nombre} de ${grupo.nombre}`}
            className="size-full object-contain"
          />
        ) : (
          <ProductoIlustracion
            tipo={producto.tipo}
            color1={grupo.color1}
            color2={grupo.color2}
            className="size-full max-h-40"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id={`${id}-title`} className="font-heading text-h3 font-medium">
            {producto.nombre}
          </h2>
          <span
            aria-live="polite"
            className="shrink-0 text-right text-h3 font-semibold text-foreground"
          >
            {desde ? (
              <span className="block text-meta font-normal text-muted-foreground">
                Desde
              </span>
            ) : null}
            {precioMostrado === null ? "Consultar" : pesosLabel(precioMostrado)}
          </span>
        </div>
        {producto.mejor_precio ? (
          <Link
            href={producto.mejor_precio.url}
            className="group flex items-center gap-2 rounded-input border border-success bg-card px-3 py-2 text-meta text-foreground transition-colors duration-200 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Tag aria-hidden="true" className="size-4 shrink-0 text-success" />
            <span className="flex-1">
              Más barato en{" "}
              <span className="font-semibold">
                {producto.mejor_precio.tienda}
              </span>
              :{" "}
              <span className="font-semibold">
                {producto.mejor_precio.desde ? "desde " : ""}
                {pesosLabel(producto.mejor_precio.precio)}
              </span>
            </span>
            <span className="flex items-center gap-1 font-semibold text-primary">
              Ver
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </span>
          </Link>
        ) : null}
        {demoras ? (
          producto.en_stock ? (
            <p className="flex items-center gap-1.5 text-meta font-semibold text-success">
              <Truck aria-hidden="true" className="size-4" />
              En stock · llega en {demoras.stock}
            </p>
          ) : (
            <p className="flex items-center gap-1.5 text-meta text-muted-foreground">
              <Clock aria-hidden="true" className="size-4" />
              Llega en {demoras.pedido}
            </p>
          )
        ) : null}
        {producto.descripcion ? (
          producto.descripcion.length > 160 ? (
            <details className="group text-meta text-muted-foreground">
              <summary className="cursor-pointer list-none">
                <span className="line-clamp-2 group-open:hidden">
                  {producto.descripcion}
                </span>
                <span className="font-semibold text-primary underline-offset-4 hover:underline group-open:hidden">
                  Ver detalles
                </span>
                <span className="hidden font-semibold text-primary group-open:inline">
                  Ocultar detalles
                </span>
              </summary>
              <p className="mt-2 whitespace-pre-line">{producto.descripcion}</p>
            </details>
          ) : (
            <p className="text-meta text-muted-foreground">
              {producto.descripcion}
            </p>
          )
        ) : null}
        {tieneOpciones ? (
          <SelectField
            id={`${id}-opcion`}
            label={opcionLabel}
            value={opcion}
            onChange={(e) => {
              setOpcion(e.target.value);
              setError(null);
            }}
            error={error}
          >
            <option value="">Elegí {opcionLabel.toLowerCase()}</option>
            {producto.opciones.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </SelectField>
        ) : null}
        {producto.medidas && producto.medidas.filas.length > 0 ? (
          <GuiaTalles
            prenda={producto.nombre}
            tipo={producto.tipo}
            medidas={producto.medidas}
            seleccionado={opcion}
          />
        ) : null}
        {consultar ? null : (
          <div className="flex items-center gap-3">
            <span id={`${id}-cantidad`} className="text-meta font-semibold">
              Cantidad
            </span>
            <div
              role="group"
              aria-labelledby={`${id}-cantidad`}
              className="flex items-center gap-2"
            >
              <button
                type="button"
                className={stepper}
                onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                disabled={cantidad <= 1}
                aria-label={`Una ${nombre} menos`}
              >
                <Minus aria-hidden="true" className="size-4" />
              </button>
              <output
                aria-live="polite"
                className="min-w-8 text-center text-h3 font-semibold"
              >
                {cantidad}
              </output>
              <button
                type="button"
                className={stepper}
                onClick={() =>
                  setCantidad((c) => Math.min(MAX_CANTIDAD, c + 1))
                }
                disabled={cantidad >= MAX_CANTIDAD}
                aria-label={`Una ${nombre} más`}
              >
                <Plus aria-hidden="true" className="size-4" />
              </button>
            </div>
          </div>
        )}
        {consultar ? (
          <>
            <p className="text-meta text-muted-foreground">
              El precio de este {opcionLabel.toLowerCase()} se consulta.
            </p>
            {consultaUrl ? (
              <Button asChild variant="whatsapp" className="mt-auto w-full">
                <a href={consultaUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle aria-hidden="true" />
                  Consultar por WhatsApp
                </a>
              </Button>
            ) : null}
          </>
        ) : (
          <Button
            type="button"
            variant="primary"
            className="mt-auto w-full"
            onClick={handleAdd}
            aria-describedby={`${id}-title`}
          >
            Agregar al carrito
          </Button>
        )}
        <p aria-live="polite" className="min-h-6 text-meta">
          {added ? (
            <span className="inline-flex flex-wrap items-center gap-1 font-semibold text-success">
              <Check aria-hidden="true" className="size-4" />
              {added}{" "}
              <Link
                href={`/tiendas/${tienda}/carrito`}
                className="text-primary underline underline-offset-4"
              >
                Ver carrito
              </Link>
            </span>
          ) : null}
        </p>
      </div>
    </li>
  );
}
