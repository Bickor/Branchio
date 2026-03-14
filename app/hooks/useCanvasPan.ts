'use client';

import { useState, useCallback, useRef, type RefObject, type WheelEvent, type PointerEvent } from 'react';

interface CanvasState {
  /** X offset of the viewport origin in graph-space coordinates. */
  panX: number;
  /** Y offset of the viewport origin in graph-space coordinates. */
  panY: number;
  /** Zoom level (1 = 100%). */
  zoom: number;
}

interface UseCanvasPanReturn {
  /** Current pan/zoom state. */
  state: CanvasState;
  /** Ref to attach to the container element. */
  containerRef: RefObject<HTMLDivElement | null>;
  /** Pointer down handler — attach to the container. */
  onPointerDown: (e: PointerEvent) => void;
  /** Pointer move handler — attach to the container. */
  onPointerMove: (e: PointerEvent) => void;
  /** Pointer up handler — attach to the container. */
  onPointerUp: (e: PointerEvent) => void;
  /** Wheel handler — attach to the container. */
  onWheel: (e: WheelEvent) => void;
  /** Programmatically fit all content into the viewport. */
  fitToView: (contentWidth: number, contentHeight: number) => void;
  /** Reset to zoom 1 and center on content. */
  resetView: (contentWidth: number, contentHeight: number) => void;
  /** Zoom in by a step. */
  zoomIn: () => void;
  /** Zoom out by a step. */
  zoomOut: () => void;
}

const MIN_ZOOM = 0.15;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.2;
const ZOOM_WHEEL_FACTOR = 0.001;

export function useCanvasPan(initialState?: Partial<CanvasState>): UseCanvasPanReturn {
  const [state, setState] = useState<CanvasState>({
    panX: initialState?.panX ?? 0,
    panY: initialState?.panY ?? 0,
    zoom: initialState?.zoom ?? 1,
  });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const isPanning = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  const clampZoom = (z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));

  // ── Pointer-based panning ────────────────────────────────────────────────

  const onPointerDown = useCallback((e: PointerEvent) => {
    // Only pan on primary button (left click) or touch
    if (e.button !== 0) return;

    // Don't start panning if the target is an interactive element (edit buttons)
    const target = e.target as SVGElement | HTMLElement;
    if (target.closest('[data-interactive]')) return;

    isPanning.current = true;
    lastPointer.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }, []);

  const onPointerMove = useCallback((e: PointerEvent) => {
    if (!isPanning.current) return;

    const dx = e.clientX - lastPointer.current.x;
    const dy = e.clientY - lastPointer.current.y;
    lastPointer.current = { x: e.clientX, y: e.clientY };

    setState(prev => ({
      ...prev,
      panX: prev.panX - dx / prev.zoom,
      panY: prev.panY - dy / prev.zoom,
    }));
  }, []);

  const onPointerUp = useCallback((e: PointerEvent) => {
    isPanning.current = false;
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
  }, []);

  // ── Wheel-based zoom (zoom towards cursor) ──────────────────────────────

  const onWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();

    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    // Cursor position relative to the container
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    setState(prev => {
      const oldZoom = prev.zoom;
      const newZoom = clampZoom(oldZoom * (1 - e.deltaY * ZOOM_WHEEL_FACTOR));

      // Zoom towards cursor: adjust pan so the point under the cursor stays fixed
      const graphXUnderCursor = prev.panX + cx / oldZoom;
      const graphYUnderCursor = prev.panY + cy / oldZoom;

      return {
        zoom: newZoom,
        panX: graphXUnderCursor - cx / newZoom,
        panY: graphYUnderCursor - cy / newZoom,
      };
    });
  }, []);

  // ── Programmatic controls ────────────────────────────────────────────────

  const fitToView = useCallback((contentWidth: number, contentHeight: number) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const padFraction = 0.05; // 5% padding on each side
    const availW = rect.width * (1 - 2 * padFraction);
    const availH = rect.height * (1 - 2 * padFraction);

    const zoom = clampZoom(Math.min(availW / contentWidth, availH / contentHeight));

    // Center the content
    const panX = (contentWidth - rect.width / zoom) / 2;
    const panY = (contentHeight - rect.height / zoom) / 2;

    setState({ panX, panY, zoom });
  }, []);

  const resetView = useCallback((contentWidth: number, contentHeight: number) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const panX = (contentWidth - rect.width) / 2;
    const panY = (contentHeight - rect.height) / 2;

    setState({ panX, panY, zoom: 1 });
  }, []);

  const zoomIn = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    setState(prev => {
      const oldZoom = prev.zoom;
      const newZoom = clampZoom(oldZoom + ZOOM_STEP);

      const graphXCenter = prev.panX + cx / oldZoom;
      const graphYCenter = prev.panY + cy / oldZoom;

      return {
        zoom: newZoom,
        panX: graphXCenter - cx / newZoom,
        panY: graphYCenter - cy / newZoom,
      };
    });
  }, []);

  const zoomOut = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;

    setState(prev => {
      const oldZoom = prev.zoom;
      const newZoom = clampZoom(oldZoom - ZOOM_STEP);

      const graphXCenter = prev.panX + cx / oldZoom;
      const graphYCenter = prev.panY + cy / oldZoom;

      return {
        zoom: newZoom,
        panX: graphXCenter - cx / newZoom,
        panY: graphYCenter - cy / newZoom,
      };
    });
  }, []);

  return {
    state,
    containerRef,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onWheel,
    fitToView,
    resetView,
    zoomIn,
    zoomOut,
  };
}
