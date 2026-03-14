import type { Person, Relationship, RelType } from '@/app/types';

export interface NodePosition {
  x: number;
  y: number;
}

export interface GraphLayoutResult {
  nodePositions: Record<string, NodePosition>;
  svgWidth: number;
  svgHeight: number;
}

const NODE_SLOT = 220;
const LEVEL_H = 170;
const PAD = 60;

/**
 * Compute a Reingold-Tilford-style tree layout for the family graph.
 *
 * Tree edges are father/mother/adopted relationships.
 * Returns positions for every person node plus the overall SVG dimensions.
 */
export function computeGraphLayout(
  people: Person[],
  relationships: Relationship[],
): GraphLayoutResult {
  // Build parent -> children map (father/mother/adopted = tree edges)
  const layoutChildren: Record<string, string[]> = {};
  const layoutParent: Record<string, string> = {};

  for (const p of people) {
    layoutChildren[p.id] = [];
  }

  for (const r of relationships) {
    if (r.type === 'father' || r.type === 'mother' || r.type === 'adopted') {
      if (!layoutParent[r.personBId]) {
        layoutParent[r.personBId] = r.personAId;
        layoutChildren[r.personAId].push(r.personBId);
      }
    }
  }

  // Assign depth via BFS from roots
  const depthMap: Record<string, number> = {};
  const roots = people.filter(p => !layoutParent[p.id]);
  const bfsQueue: string[] = roots.map(p => p.id);

  for (const id of bfsQueue) {
    depthMap[id] = 0;
  }

  let qi = 0;
  while (qi < bfsQueue.length) {
    const id = bfsQueue[qi++];
    for (const childId of layoutChildren[id]) {
      if (depthMap[childId] === undefined) {
        depthMap[childId] = depthMap[id] + 1;
        bfsQueue.push(childId);
      }
    }
  }

  // Assign depth 0 to any orphaned nodes
  for (const p of people) {
    if (depthMap[p.id] === undefined) {
      depthMap[p.id] = 0;
    }
  }

  // Recursive layout
  const nodePositions: Record<string, NodePosition> = {};

  const subtreeWidth = (id: string): number => {
    const children = layoutChildren[id];
    if (children.length === 0) return NODE_SLOT;
    return children.reduce((sum, cid) => sum + subtreeWidth(cid), 0);
  };

  const place = (id: string, left: number, depth: number) => {
    const children = layoutChildren[id];
    const y = PAD + depth * LEVEL_H;

    if (children.length === 0) {
      nodePositions[id] = { x: left + NODE_SLOT / 2, y };
      return;
    }

    let cursor = left;
    for (const childId of children) {
      place(childId, cursor, depth + 1);
      cursor += subtreeWidth(childId);
    }

    const firstChildX = nodePositions[children[0]].x;
    const lastChildX = nodePositions[children[children.length - 1]].x;
    nodePositions[id] = { x: (firstChildX + lastChildX) / 2, y };
  };

  let cursor = PAD;
  for (const root of roots) {
    place(root.id, cursor, 0);
    cursor += subtreeWidth(root.id);
  }

  // Place isolated nodes (no parent/child relationships at all)
  for (const p of people) {
    if (!nodePositions[p.id]) {
      nodePositions[p.id] = { x: cursor + NODE_SLOT / 2, y: PAD };
      cursor += NODE_SLOT;
    }
  }

  // Compute SVG dimensions
  const maxDepth =
    people.length > 0 ? Math.max(0, ...people.map(p => depthMap[p.id] ?? 0)) : 0;
  const allX = Object.values(nodePositions).map(p => p.x);
  const svgWidth = Math.max(900, (allX.length > 0 ? Math.max(...allX) : 0) + PAD + 100);
  const svgHeight = (maxDepth + 1) * LEVEL_H + PAD + 60;

  return { nodePositions, svgWidth, svgHeight };
}

/**
 * Build an SVG path string for a relationship edge.
 */
export function computeEdgePath(
  rel: Relationship,
  nodePositions: Record<string, NodePosition>,
): string {
  const A = nodePositions[rel.personAId];
  const B = nodePositions[rel.personBId];
  if (!A || !B) return '';

  const parentEdgeTypes = new Set<RelType>(['father', 'mother', 'adopted']);

  if (parentEdgeTypes.has(rel.type)) {
    // Smooth cubic bezier: bottom of parent -> top of child
    const cy = (A.y + B.y) / 2;
    return `M ${A.x} ${A.y + 40} C ${A.x} ${cy} ${B.x} ${cy} ${B.x} ${B.y - 40}`;
  }

  // Horizontal relationship: gentle arc above the nodes
  const [L, R] = A.x <= B.x ? [A, B] : [B, A];
  const arcY = Math.min(L.y, R.y) - 30;
  return `M ${L.x + 90} ${L.y} Q ${(L.x + R.x) / 2} ${arcY} ${R.x - 90} ${R.y}`;
}

/**
 * Determine the Y position for an edge label.
 */
export function computeEdgeLabelY(
  rel: Relationship,
  nodePositions: Record<string, NodePosition>,
): number {
  const A = nodePositions[rel.personAId];
  const B = nodePositions[rel.personBId];
  if (!A || !B) return 0;

  const parentEdgeTypes = new Set<RelType>(['father', 'mother', 'adopted']);

  return parentEdgeTypes.has(rel.type)
    ? (A.y + B.y) / 2 - 6
    : Math.min(A.y, B.y) - 36;
}
