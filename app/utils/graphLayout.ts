import type { Person, Relationship, RelType } from '@/app/types';

export interface NodePosition {
  x: number;
  y: number;
}

/** Edge type for rendering — includes 'parent' as a merged father+mother visual type. */
export type EdgeType = RelType | 'parent';

export interface EdgePath {
  relId: string;
  path: string;
  labelX: number;
  labelY: number;
  type: EdgeType;
  /** If true, don't render a text label for this edge segment. */
  hideLabel?: boolean;
}

export interface GraphLayoutResult {
  nodePositions: Record<string, NodePosition>;
  edges: EdgePath[];
  svgWidth: number;
  svgHeight: number;
}

// ── Constants ────────────────────────────────────────────────────────────────

const NODE_W = 180;
const NODE_H = 80;
/** Horizontal gap between two nodes in a couple pair. */
const COUPLE_GAP = 30;
/** Width of a "couple unit" (two nodes + gap between them). */
const COUPLE_UNIT_W = NODE_W * 2 + COUPLE_GAP;
/** Minimum horizontal space allocated per leaf unit in the tree. */
const NODE_SLOT = Math.max(COUPLE_UNIT_W + 40, 220);
/** Vertical distance between generation rows. */
const LEVEL_H = 170;
/** Canvas padding. */
const PAD = 60;

const COUPLE_REL_TYPES = new Set<RelType>(['married', 'divorced', 'partner']);
const PARENT_REL_TYPES = new Set<RelType>(['father', 'mother', 'adopted']);

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Find all couple-type relationships and return a map: personId -> partnerId. */
function buildCoupleMap(
  people: Person[],
  relationships: Relationship[],
): Map<string, string> {
  const coupleOf = new Map<string, string>();
  const personIds = new Set(people.map(p => p.id));

  for (const r of relationships) {
    if (!COUPLE_REL_TYPES.has(r.type)) continue;
    if (!personIds.has(r.personAId) || !personIds.has(r.personBId)) continue;
    // First couple relationship wins (a person can only be in one couple pair
    // for layout purposes; additional marriages are still drawn as edges).
    if (!coupleOf.has(r.personAId) && !coupleOf.has(r.personBId)) {
      coupleOf.set(r.personAId, r.personBId);
      coupleOf.set(r.personBId, r.personAId);
    }
  }
  return coupleOf;
}

// ── Main layout ──────────────────────────────────────────────────────────────

export function computeGraphLayout(
  people: Person[],
  relationships: Relationship[],
): GraphLayoutResult {
  if (people.length === 0) {
    return { nodePositions: {}, edges: [], svgWidth: 900, svgHeight: 300 };
  }

  const coupleOf = buildCoupleMap(people, relationships);

  // ── Build tree structure ─────────────────────────────────────────────────
  // For each child, pick ONE canonical parent for the tree.
  // Prefer the parent who is in a couple pair so we can attach the child to
  // the couple unit.
  const canonicalParent: Record<string, string> = {};
  const treeChildren: Record<string, string[]> = {};

  for (const p of people) {
    treeChildren[p.id] = [];
  }

  for (const r of relationships) {
    if (!PARENT_REL_TYPES.has(r.type)) continue;
    const childId = r.personBId;
    const parentId = r.personAId;
    if (!treeChildren[parentId] || !treeChildren[childId]) continue;

    if (!canonicalParent[childId]) {
      canonicalParent[childId] = parentId;
      treeChildren[parentId].push(childId);
    } else {
      // Child already has a canonical parent. If the current canonical parent
      // is not in a couple with this new parent, and this new parent IS in a
      // couple with the canonical parent, we keep as-is (child is already
      // attached to the couple). But if the new parent has children of their
      // own and the current canonical doesn't, switch.
      // For simplicity: if the new parent is the couple partner of the
      // canonical parent, skip (child already under the couple). Otherwise
      // ignore the duplicate — the edge will still be drawn.
      const existingParent = canonicalParent[childId];
      if (coupleOf.get(existingParent) === parentId) {
        // Already covered by couple — skip.
      } else if (coupleOf.get(parentId) === existingParent) {
        // Same couple, other direction — skip.
      }
      // Otherwise: secondary parent edge will be drawn but child stays with
      // the first canonical parent in the tree.
    }
  }

  // ── Determine "family unit" representatives ──────────────────────────────
  // A family unit is either a couple pair or a single person. For tree layout
  // purposes we pick one person per couple as the "representative" and the
  // partner just tags along.
  // The representative is the person who has children in the tree (or the
  // first one alphabetically).
  const representativeOf = new Map<string, string>(); // personId -> repId
  const visited = new Set<string>();

  for (const p of people) {
    if (visited.has(p.id)) continue;
    const partnerId = coupleOf.get(p.id);
    if (partnerId && !visited.has(partnerId)) {
      // Decide who is the representative: prefer the one with tree children.
      const aHasKids = treeChildren[p.id].length > 0;
      const bHasKids = treeChildren[partnerId].length > 0;
      let rep: string;
      let dep: string;
      if (aHasKids && !bHasKids) {
        rep = p.id;
        dep = partnerId;
      } else if (bHasKids && !aHasKids) {
        rep = partnerId;
        dep = p.id;
      } else {
        // Both have kids or neither does; pick the one listed first.
        rep = p.id;
        dep = partnerId;
      }
      representativeOf.set(rep, rep);
      representativeOf.set(dep, rep);

      // Move the dependent's tree children under the representative
      if (treeChildren[dep].length > 0) {
        for (const childId of treeChildren[dep]) {
          if (!treeChildren[rep].includes(childId)) {
            treeChildren[rep].push(childId);
          }
          canonicalParent[childId] = rep;
        }
        treeChildren[dep] = [];
      }

      // If the dependent has a canonical parent (is someone's child), transfer
      // that parent linkage to the representative so the couple unit is placed
      // under the correct parent in the tree.
      if (canonicalParent[dep] && !canonicalParent[rep]) {
        const parentId = canonicalParent[dep];
        canonicalParent[rep] = parentId;
        // Replace the dep with rep in the parent's treeChildren
        const parentKids = treeChildren[parentId];
        const depIdx = parentKids.indexOf(dep);
        if (depIdx !== -1) {
          parentKids[depIdx] = rep;
        } else if (!parentKids.includes(rep)) {
          parentKids.push(rep);
        }
      }

      visited.add(p.id);
      visited.add(partnerId);
    } else {
      representativeOf.set(p.id, p.id);
      visited.add(p.id);
    }
  }

  // ── Assign depth (BFS from roots) ────────────────────────────────────────
  // Only representatives participate in the tree; partners inherit their
  // representative's depth.
  const depthMap: Record<string, number> = {};
  const repRoots = people
    .filter(p => representativeOf.get(p.id) === p.id && !canonicalParent[p.id])
    .map(p => p.id);

  const bfsQueue: string[] = [...repRoots];
  for (const id of repRoots) {
    depthMap[id] = 0;
  }

  let qi = 0;
  while (qi < bfsQueue.length) {
    const id = bfsQueue[qi++];
    for (const childId of treeChildren[id]) {
      const childRep = representativeOf.get(childId) ?? childId;
      if (depthMap[childRep] === undefined) {
        depthMap[childRep] = depthMap[id] + 1;
        if (childRep !== childId) {
          depthMap[childId] = depthMap[childRep];
        }
        bfsQueue.push(childRep);
      }
    }
  }

  // ── Propagate depth via sibling relationships ─────────────────────────
  // A person connected only via sibling relationships (no parent) would
  // otherwise end up at depth 0 (as a "floating root"). We need to:
  // 1. Assign depth to unvisited nodes whose sibling already has a depth
  // 2. Reassign "floating roots" (roots with no parent rels whose sibling
  //    has a tree-derived depth) to match their sibling's depth

  // Build a set of people who have at least one incoming parent relationship
  const hasParentRel = new Set<string>();
  for (const r of relationships) {
    if (PARENT_REL_TYPES.has(r.type)) {
      hasParentRel.add(r.personBId); // personB is the child
    }
  }

  // A "floating root" is a representative that ended up as a root (depth 0)
  // but neither them nor their partner have any incoming parent relationship.
  // They're roots only because they lack parent data, not because they're
  // truly at the top of the tree.
  const repRootSet = new Set(repRoots);
  const isFloatingRoot = (repId: string): boolean => {
    if (!repRootSet.has(repId)) return false;
    // Check if the rep or their partner have a parent relationship as child
    if (hasParentRel.has(repId)) return false;
    const partnerId = coupleOf.get(repId);
    if (partnerId && hasParentRel.has(partnerId)) return false;
    return true;
  };

  const siblingRels = relationships.filter(r => r.type === 'sibling');
  let siblingChanged = true;
  while (siblingChanged) {
    siblingChanged = false;
    for (const r of siblingRels) {
      const aRep = representativeOf.get(r.personAId) ?? r.personAId;
      const bRep = representativeOf.get(r.personBId) ?? r.personBId;
      const aDepth = depthMap[aRep];
      const bDepth = depthMap[bRep];

      if (aDepth !== undefined && bDepth === undefined) {
        depthMap[bRep] = aDepth;
        siblingChanged = true;
      } else if (bDepth !== undefined && aDepth === undefined) {
        depthMap[aRep] = bDepth;
        siblingChanged = true;
      } else if (aDepth !== undefined && bDepth !== undefined && aDepth !== bDepth) {
        // Both have depths but they differ. If one is a floating root,
        // reassign it to match the other sibling's depth.
        if (isFloatingRoot(aRep) && !isFloatingRoot(bRep)) {
          depthMap[aRep] = bDepth;
          siblingChanged = true;
        } else if (isFloatingRoot(bRep) && !isFloatingRoot(aRep)) {
          depthMap[bRep] = aDepth;
          siblingChanged = true;
        }
      }
    }
  }

  // Re-cascade depths for any reps whose depth was changed by sibling
  // propagation — their subtree children need to be offset accordingly.
  // Also "adopt" moved floating roots into their sibling's parent subtree
  // so the placement algorithm positions them correctly.
  const movedRoots = new Set<string>();
  for (const repId of repRoots) {
    if (depthMap[repId] !== 0) {
      movedRoots.add(repId);
    }
  }

  // For each moved root, find the sibling that caused the move and attach
  // the root as a child of the sibling's parent in the tree.
  for (const movedId of movedRoots) {
    for (const r of siblingRels) {
      const aRep = representativeOf.get(r.personAId) ?? r.personAId;
      const bRep = representativeOf.get(r.personBId) ?? r.personBId;
      let siblingRep: string | null = null;
      if (aRep === movedId) siblingRep = bRep;
      else if (bRep === movedId) siblingRep = aRep;
      if (!siblingRep) continue;

      // Find the sibling's canonical parent (in the tree)
      const siblingParent = canonicalParent[siblingRep];
      if (siblingParent && treeChildren[siblingParent]) {
        // Adopt the moved root under the same parent
        if (!treeChildren[siblingParent].includes(movedId)) {
          treeChildren[siblingParent].push(movedId);
        }
        canonicalParent[movedId] = siblingParent;
        break; // only need one adoption
      }
    }
  }

  // Remove moved roots from repRoots so they aren't placed independently
  const finalRepRoots = repRoots.filter(id => !movedRoots.has(id));

  // Cascade depths for moved roots' subtrees
  const recascadeQueue: string[] = [...movedRoots];
  while (recascadeQueue.length > 0) {
    const id = recascadeQueue.shift()!;
    for (const childId of treeChildren[id]) {
      const childRep = representativeOf.get(childId) ?? childId;
      const expectedDepth = depthMap[id] + 1;
      if (depthMap[childRep] !== expectedDepth) {
        depthMap[childRep] = expectedDepth;
        recascadeQueue.push(childRep);
      }
    }
  }

  // Assign depth to partners and any orphans
  for (const p of people) {
    const rep = representativeOf.get(p.id) ?? p.id;
    if (depthMap[p.id] === undefined) {
      if (depthMap[rep] !== undefined) {
        depthMap[p.id] = depthMap[rep];
      } else {
        depthMap[p.id] = 0;
        depthMap[rep] = 0;
      }
    }
  }

  // ── Recursive subtree width + placement ──────────────────────────────────
  const nodePositions: Record<string, NodePosition> = {};

  // For layout, work with representative IDs only.
  const isCouple = (id: string): boolean => {
    const partnerId = coupleOf.get(id);
    return partnerId !== undefined && representativeOf.get(partnerId) === id;
  };

  // Width of a family unit at the leaf level.
  const unitSlot = (id: string): number => {
    return isCouple(id) ? Math.max(NODE_SLOT, COUPLE_UNIT_W + 40) : NODE_SLOT;
  };

  const subtreeWidth = (id: string): number => {
    const kids = treeChildren[id];
    if (kids.length === 0) return unitSlot(id);
    let total = 0;
    for (const cid of kids) {
      const cRep = representativeOf.get(cid) ?? cid;
      total += subtreeWidth(cRep);
    }
    return Math.max(total, unitSlot(id));
  };

  const place = (id: string, left: number, depth: number) => {
    const y = PAD + depth * LEVEL_H;
    const kids = treeChildren[id];
    const couple = isCouple(id);
    const partnerId = couple ? coupleOf.get(id)! : null;

    if (kids.length === 0) {
      const centerX = left + unitSlot(id) / 2;
      if (couple && partnerId) {
        // Place the pair side by side
        nodePositions[id] = { x: centerX - (NODE_W + COUPLE_GAP) / 2, y };
        nodePositions[partnerId] = { x: centerX + (NODE_W + COUPLE_GAP) / 2, y };
      } else {
        nodePositions[id] = { x: centerX, y };
      }
      return;
    }

    // Place children first
    let cursor = left;
    const childReps: string[] = [];
    for (const cid of kids) {
      const cRep = representativeOf.get(cid) ?? cid;
      if (!childReps.includes(cRep)) {
        place(cRep, cursor, depth + 1);
        cursor += subtreeWidth(cRep);
        childReps.push(cRep);
      }
    }

    // Center the parent (or couple) above the children
    const firstChildRep = childReps[0];
    const lastChildRep = childReps[childReps.length - 1];

    // Get the center range of the first and last child units
    const firstCenter = getUnitCenter(firstChildRep);
    const lastCenter = getUnitCenter(lastChildRep);
    const centerX = (firstCenter + lastCenter) / 2;

    if (couple && partnerId) {
      nodePositions[id] = { x: centerX - (NODE_W + COUPLE_GAP) / 2, y };
      nodePositions[partnerId] = { x: centerX + (NODE_W + COUPLE_GAP) / 2, y };
    } else {
      nodePositions[id] = { x: centerX, y };
    }
  };

  /** Get the X center of a placed unit (couple midpoint or single node). */
  function getUnitCenter(repId: string): number {
    const pos = nodePositions[repId];
    if (!pos) return 0;
    const partnerId = coupleOf.get(repId);
    if (partnerId && representativeOf.get(partnerId) === repId) {
      const pPos = nodePositions[partnerId];
      if (pPos) return (pos.x + pPos.x) / 2;
    }
    return pos.x;
  }

  // Place all representative roots
  let cursor = PAD;
  for (const rootId of finalRepRoots) {
    place(rootId, cursor, 0);
    cursor += subtreeWidth(rootId);
  }

  // Place any remaining unplaced nodes (isolated, no tree relationships)
  for (const p of people) {
    if (nodePositions[p.id]) continue;
    const rep = representativeOf.get(p.id) ?? p.id;
    if (nodePositions[rep] && rep !== p.id) {
      // This is a partner whose representative is already placed but they
      // weren't placed (shouldn't happen, but handle gracefully).
      const repPos = nodePositions[rep];
      nodePositions[p.id] = { x: repPos.x + NODE_W + COUPLE_GAP, y: repPos.y };
    } else if (!nodePositions[p.id]) {
      const couple = isCouple(p.id);
      const partnerId = couple ? coupleOf.get(p.id)! : null;
      if (couple && partnerId) {
        const cx = cursor + unitSlot(p.id) / 2;
        nodePositions[p.id] = { x: cx - (NODE_W + COUPLE_GAP) / 2, y: PAD };
        if (!nodePositions[partnerId]) {
          nodePositions[partnerId] = { x: cx + (NODE_W + COUPLE_GAP) / 2, y: PAD };
        }
        cursor += unitSlot(p.id);
      } else {
        nodePositions[p.id] = { x: cursor + NODE_SLOT / 2, y: PAD };
        cursor += NODE_SLOT;
      }
    }
  }

  // ── Compute SVG dimensions ───────────────────────────────────────────────
  const allPos = Object.values(nodePositions);
  const maxDepth = Math.max(0, ...Object.values(depthMap));
  const maxX = allPos.length > 0 ? Math.max(...allPos.map(p => p.x)) : 0;
  const svgWidth = Math.max(900, maxX + PAD + NODE_W);
  const svgHeight = (maxDepth + 1) * LEVEL_H + PAD + 60;

  // ── Compute edge paths ───────────────────────────────────────────────────
  const edges = computeAllEdges(relationships, nodePositions, coupleOf);

  return { nodePositions, edges, svgWidth, svgHeight };
}

// ── Edge routing ─────────────────────────────────────────────────────────────

function computeAllEdges(
  relationships: Relationship[],
  nodePositions: Record<string, NodePosition>,
  coupleOf: Map<string, string>,
): EdgePath[] {
  const edges: EdgePath[] = [];

  // ── Group parent-child edges by "departure unit" ──────────────────────
  // A departure unit is either a couple pair or a single parent. All children
  // sharing the same departure unit get drawn as one fan-out (vertical stem →
  // horizontal bus → vertical drops to each child).

  // Key: canonical departure key (e.g. "coupleRepId" or "singleParentId")
  // Value: { departX, departY, childPositions, relIds, edgeType }
  interface FanOutGroup {
    departX: number;
    departY: number;
    children: { id: string; x: number; topY: number }[];
    relIds: string[];
    edgeType: EdgeType;
  }
  const fanOutGroups = new Map<string, FanOutGroup>();
  const parentEdgeRelIds = new Set<string>(); // all parent rels handled by fan-out

  for (const rel of relationships) {
    if (!PARENT_REL_TYPES.has(rel.type)) continue;
    const parentId = rel.personAId;
    const childId = rel.personBId;
    const parentPos = nodePositions[parentId];
    const childPos = nodePositions[childId];
    if (!parentPos || !childPos) continue;

    // Determine the departure unit key and position
    const partnerId = coupleOf.get(parentId);
    let groupKey: string;
    let departX: number;
    let departY: number;
    let isMergedCouple = false;

    if (partnerId && nodePositions[partnerId]) {
      // Parent is in a couple — check if the partner also has a parent
      // relationship to this same child before deciding the departure point.
      const partnerAlsoParent = relationships.some(
        r => PARENT_REL_TYPES.has(r.type) && r.personAId === partnerId && r.personBId === childId,
      );
      isMergedCouple = partnerAlsoParent && rel.type !== 'adopted';

      if (isMergedCouple) {
        // Both parents connect to this child — depart from couple midpoint
        const partnerPos = nodePositions[partnerId];
        groupKey = `couple-${[parentId, partnerId].sort().join('-')}`;
        departX = (parentPos.x + partnerPos.x) / 2;
        departY = (parentPos.y + partnerPos.y) / 2; // couple connector center
      } else {
        // Only this parent connects to this child — depart from the parent's
        // own node bottom center, not the couple midpoint
        groupKey = `single-${parentId}`;
        departX = parentPos.x;
        departY = parentPos.y + NODE_H / 2; // bottom of node
      }
    } else {
      // Single parent (no couple) — group key is just the parent ID
      groupKey = `single-${parentId}`;
      departX = parentPos.x;
      departY = parentPos.y + NODE_H / 2; // bottom of node
    }

    if (!fanOutGroups.has(groupKey)) {
      fanOutGroups.set(groupKey, {
        departX,
        departY,
        children: [],
        relIds: [],
        edgeType: isMergedCouple ? 'parent' : rel.type,
      });
    }

    const group = fanOutGroups.get(groupKey)!;

    // Only add each child once per group (avoid duplicates when both parents
    // in a couple have separate relationships to the same child)
    if (!group.children.some(c => c.id === childId)) {
      group.children.push({
        id: childId,
        x: childPos.x,
        topY: childPos.y - NODE_H / 2,
      });
    }
    group.relIds.push(rel.id);
    parentEdgeRelIds.add(rel.id);

    // If both parents in a couple connect to this child, mark as merged
    if (isMergedCouple && group.edgeType !== 'parent') {
      group.edgeType = 'parent';
    }
  }

  // ── Emit fan-out edges for each parent group ──────────────────────────
  for (const [, group] of fanOutGroups) {
    const fanEdges = computeFanOutEdges(group.departX, group.departY, group.children, group.relIds, group.edgeType);
    edges.push(...fanEdges);
  }

  // ── Process non-parent relationships ──────────────────────────────────
  for (const rel of relationships) {
    if (parentEdgeRelIds.has(rel.id)) continue; // handled by fan-out

    const A = nodePositions[rel.personAId];
    const B = nodePositions[rel.personBId];
    if (!A || !B) continue;

    if (COUPLE_REL_TYPES.has(rel.type)) {
      const edge = computeCoupleEdge(rel, A, B);
      if (edge) edges.push(edge);
    } else {
      // Sibling or other: arc above the nodes
      const edge = computeSiblingEdge(rel, A, B);
      if (edge) edges.push(edge);
    }
  }

  return edges;
}

// ── Fan-out parent edge pattern ──────────────────────────────────────────────
//
// The classic family tree pattern:
//   1. Vertical stem from departure point down to bus Y
//   2. Horizontal bus spanning from leftmost child X to rightmost child X
//   3. Vertical drops from bus to each child's top
//
// For a single child directly below, this simplifies to a straight vertical line.

function computeFanOutEdges(
  departX: number,
  departY: number,
  children: { id: string; x: number; topY: number }[],
  relIds: string[],
  edgeType: EdgeType,
): EdgePath[] {
  if (children.length === 0) return [];

  // Sort children left to right
  const sorted = [...children].sort((a, b) => a.x - b.x);
  const childTopY = sorted[0].topY; // assume all children at same Y level

  // Bus Y: halfway between departure and child top
  const busY = departY + (childTopY - departY) / 2;

  const r = 10; // corner radius

  if (sorted.length === 1) {
    // Single child: straight vertical (or L-shaped if offset)
    const child = sorted[0];
    const relId = relIds[0] ?? `fanout-${child.id}`;
    let path: string;
    let labelX: number;
    let labelY: number;

    if (Math.abs(departX - child.x) < 2) {
      // Straight vertical
      path = `M ${departX} ${departY} L ${child.x} ${child.topY}`;
      labelX = departX + 15;
      labelY = (departY + child.topY) / 2;
    } else {
      // L-shaped with rounded corner
      const dir = child.x > departX ? 1 : -1;
      path = [
        `M ${departX} ${departY}`,
        `L ${departX} ${busY - r}`,
        `Q ${departX} ${busY} ${departX + dir * r} ${busY}`,
        `L ${child.x - dir * r} ${busY}`,
        `Q ${child.x} ${busY} ${child.x} ${busY + r}`,
        `L ${child.x} ${child.topY}`,
      ].join(' ');
      labelX = (departX + child.x) / 2;
      labelY = busY - 6;
    }

    return [{ relId, path, labelX, labelY, type: edgeType }];
  }

  // Multiple children: fan-out pattern
  const leftX = sorted[0].x;
  const rightX = sorted[sorted.length - 1].x;

  // The stem goes from departX down to busY. If departX is outside the
  // [leftX, rightX] range, clamp it so the bus doesn't overshoot.
  const clampedDepartX = Math.max(leftX, Math.min(departX, rightX));

  const paths: EdgePath[] = [];

  // Stem + bus as one combined edge
  const stemAndBus: string[] = [];

  // Vertical stem from departure to bus
  if (Math.abs(departX - clampedDepartX) < 2) {
    // Departure is within the children range — simple vertical drop to bus
    stemAndBus.push(`M ${departX} ${departY}`);
    stemAndBus.push(`L ${departX} ${busY}`);
  } else {
    // Departure is outside children range — route with a corner
    const dir = clampedDepartX > departX ? 1 : -1;
    stemAndBus.push(`M ${departX} ${departY}`);
    stemAndBus.push(`L ${departX} ${busY - r}`);
    stemAndBus.push(`Q ${departX} ${busY} ${departX + dir * r} ${busY}`);
    stemAndBus.push(`L ${clampedDepartX} ${busY}`);
  }

  // Horizontal bus: left to right
  stemAndBus.push(`M ${leftX} ${busY} L ${rightX} ${busY}`);

  const busPath = stemAndBus.join(' ');
  const busLabelX = (leftX + rightX) / 2;
  const busLabelY = busY - 6;
  const busRelId = relIds[0] ?? 'fanout-bus';

  paths.push({
    relId: busRelId,
    path: busPath,
    labelX: busLabelX,
    labelY: busLabelY,
    type: edgeType,
  });

  // Vertical drops from bus to each child
  for (let i = 0; i < sorted.length; i++) {
    const child = sorted[i];
    const dropPath = `M ${child.x} ${busY} L ${child.x} ${child.topY}`;
    const dropRelId = relIds[i + 1] ?? `fanout-drop-${child.id}`;

    paths.push({
      relId: dropRelId,
      path: dropPath,
      labelX: child.x,
      labelY: busY - 6,
      type: edgeType,
      hideLabel: true,
    });
  }

  return paths;
}

function computeCoupleEdge(
  rel: Relationship,
  A: NodePosition,
  B: NodePosition,
): EdgePath {
  const [L, R] = A.x <= B.x ? [A, B] : [B, A];
  const lRight = L.x + NODE_W / 2;
  const rLeft = R.x - NODE_W / 2;

  // Same row: simple horizontal connector at the vertical center of both nodes
  const y = (L.y + R.y) / 2;
  const path = `M ${lRight} ${y} L ${rLeft} ${y}`;
  const labelX = (lRight + rLeft) / 2;
  const labelY = y - 8;

  return { relId: rel.id, path, labelX, labelY, type: rel.type };
}

function computeSiblingEdge(
  rel: Relationship,
  A: NodePosition,
  B: NodePosition,
): EdgePath {
  const [L, R] = A.x <= B.x ? [A, B] : [B, A];
  const lRight = L.x + NODE_W / 2;
  const rLeft = R.x - NODE_W / 2;
  const arcY = Math.min(L.y, R.y) - NODE_H / 2 - 20;

  const path = `M ${lRight} ${L.y} Q ${(L.x + R.x) / 2} ${arcY} ${rLeft} ${R.y}`;
  const labelX = (L.x + R.x) / 2;
  const labelY = arcY - 6;

  return { relId: rel.id, path, labelX, labelY, type: rel.type };
}
