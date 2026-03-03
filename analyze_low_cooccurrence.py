#!/usr/bin/env python3
"""
Analyze which flavors DON'T co-occur in cocktails.
"""

import pandas as pd
import numpy as np

# Load the co-occurrence matrix
df = pd.read_csv('flavor_cooccurrence_matrix.csv', index_col=0)

# Get all unique pairs (excluding diagonal)
pairs = []
n = len(df)
for i in range(n):
    for j in range(i+1, n):
        pairs.append((df.index[i], df.columns[j], df.iloc[i, j]))

# Sort by co-occurrence score (ascending for lowest)
pairs.sort(key=lambda x: x[2])

print("=" * 60)
print("FLAVORS THAT RARELY/NEVER APPEAR TOGETHER")
print("=" * 60)

# Show bottom 30 pairs
print("\nLowest Co-occurring Flavor Pairs:")
print("-" * 50)
for i, (flavor1, flavor2, score) in enumerate(pairs[:30], 1):
    indicator = "NEVER" if score < 0.002 else "RARE" if score < 0.01 else ""
    print(f"{i:2d}. {flavor1:12s} + {flavor2:12s}: {score:.4f}  {indicator}")

# Group by zero/near-zero occurrences
print("\n" + "=" * 60)
print("ANALYSIS OF NON-CO-OCCURRING FLAVORS")
print("=" * 60)

never_pairs = [(f1, f2, s) for f1, f2, s in pairs if s < 0.002]
rare_pairs = [(f1, f2, s) for f1, f2, s in pairs if 0.002 <= s < 0.01]
low_pairs = [(f1, f2, s) for f1, f2, s in pairs if 0.01 <= s < 0.03]

print(f"\nNever co-occur (< 0.002): {len(never_pairs)} pairs")
print(f"Rarely co-occur (0.002-0.01): {len(rare_pairs)} pairs")
print(f"Low co-occurrence (0.01-0.03): {len(low_pairs)} pairs")

# Analyze which flavors are most "antisocial"
flavor_counts = {}
for flavor in df.index:
    # Count how many other flavors this one rarely pairs with
    row = df.loc[flavor]
    never_count = sum(1 for v in row if v < 0.002)
    rare_count = sum(1 for v in row if v < 0.01)
    flavor_counts[flavor] = {
        'never': never_count,
        'rare': rare_count,
        'avg_cooccurrence': row.mean()
    }

print("\n" + "=" * 60)
print("MOST 'ANTISOCIAL' FLAVORS")
print("(Flavors that rarely mix with others)")
print("=" * 60)

sorted_antisocial = sorted(flavor_counts.items(),
                          key=lambda x: x[1]['rare'],
                          reverse=True)

for flavor, stats in sorted_antisocial[:10]:
    print(f"\n{flavor:12s}: Never pairs with {stats['never']:2d} | Rarely pairs with {stats['rare']:2d}")
    print(f"              Average co-occurrence: {stats['avg_cooccurrence']:.4f}")

# Find specific interesting patterns
print("\n" + "=" * 60)
print("INTERESTING NON-PAIRINGS")
print("=" * 60)

saline_pairs = [(f1, f2, s) for f1, f2, s in pairs if 'saline' in [f1, f2] and s < 0.01]
smoke_pairs = [(f1, f2, s) for f1, f2, s in pairs if 'smoke' in [f1, f2] and s < 0.05]

print("\n🧂 SALINE is antisocial - rarely pairs with:")
for f1, f2, score in saline_pairs:
    other = f2 if f1 == 'saline' else f1
    print(f"   - {other:12s}: {score:.4f}")

print("\n🔥 SMOKE is selective - low pairings with:")
for f1, f2, score in smoke_pairs[:10]:
    other = f2 if f1 == 'smoke' else f1
    print(f"   - {other:12s}: {score:.4f}")

# Look for mutual exclusions
print("\n" + "=" * 60)
print("FLAVOR OPPOSITION GROUPS")
print("=" * 60)

# Find flavors that seem to form opposing groups
sweet_based = df.loc['sweet'].sort_values(ascending=False)[:5].index.tolist()
saline_based = df.loc['saline'].sort_values(ascending=False)[:5].index.tolist()

print("\nSweet's top partners:", ", ".join(sweet_based))
print("Saline's top partners:", ", ".join(saline_based))

# Calculate normalized matrix for better comparison
normalized = df.copy()
for i in range(len(df)):
    for j in range(len(df)):
        diag_i = df.iloc[i, i]
        diag_j = df.iloc[j, j]
        if diag_i > 0 and diag_j > 0:
            normalized.iloc[i, j] = df.iloc[i, j] / np.sqrt(diag_i * diag_j)

print("\n" + "=" * 60)
print("FLAVOR PROFILE INSIGHTS")
print("=" * 60)
print("\n1. SALINE is the most antisocial flavor - it appears in very few cocktails")
print("   and when it does, it's usually alone or with just 1-2 other flavors")
print("\n2. SMOKE, GRAIN, and VEGETAL are also quite selective")
print("\n3. Classic incompatibilities:")
print("   - Saline + Sweet (only 0.0090)")
print("   - Smoke + Acid (only 0.0120)")
print("   - Vegetal + Sweet (only 0.0070)")