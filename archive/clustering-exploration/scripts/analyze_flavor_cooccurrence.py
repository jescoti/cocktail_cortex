#!/usr/bin/env python3
"""
Analyze flavor co-occurrence in cocktail recipes.
This script calculates how often different flavor profiles appear together
in cocktails, weighted by their intensity.
"""

import json
import csv
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path

def load_ingredients(csv_path):
    """Load ingredient flavor profiles from CSV."""
    ingredients = {}
    flavor_dimensions = []

    with open(csv_path, 'r') as f:
        reader = csv.DictReader(f)
        # Get flavor dimensions (excluding name, category_path, and abv)
        first_row = next(reader)
        flavor_dimensions = [k for k in first_row.keys()
                           if k not in ['name', 'category_path', 'abv']]

        # Process first row
        name = first_row['name']
        ingredients[name] = {dim: float(first_row[dim]) for dim in flavor_dimensions}

        # Process remaining rows
        for row in reader:
            name = row['name']
            ingredients[name] = {dim: float(row[dim]) for dim in flavor_dimensions}

    return ingredients, flavor_dimensions

def load_recipes(json_path):
    """Load cocktail recipes from JSON."""
    with open(json_path, 'r') as f:
        return json.load(f)

def calculate_cooccurrence_matrix(recipes, ingredients, flavor_dimensions):
    """
    Calculate weighted co-occurrence matrix for flavor pairs.

    For each cocktail:
    1. Get all ingredients and their volumes
    2. Calculate the weighted flavor profile of each ingredient
    3. For each pair of flavors, calculate co-occurrence as:
       min(flavor1_strength, flavor2_strength) * volume_weight
    4. Sum across all cocktails
    """
    n_flavors = len(flavor_dimensions)
    cooccurrence = np.zeros((n_flavors, n_flavors))
    flavor_to_idx = {flavor: i for i, flavor in enumerate(flavor_dimensions)}

    # Track total occurrences for normalization
    total_cocktails = 0

    for cocktail_name, recipe in recipes.items():
        cocktail_flavors = np.zeros(n_flavors)
        total_volume = 0

        # Calculate total volume (excluding bitters/seasonings which have no ml)
        for component in recipe['components']:
            if component['ml'] is not None:
                total_volume += component['ml']

        # Skip cocktails with no measurable volume
        if total_volume == 0:
            continue

        # Calculate weighted flavor profile for this cocktail
        for component in recipe['components']:
            ingredient_name = component['ingredient']

            # Skip if ingredient not in our database
            if ingredient_name not in ingredients:
                print(f"Warning: {ingredient_name} not found in ingredients database")
                continue

            # Get volume weight (bitters get a small fixed weight)
            if component['ml'] is None:
                volume_weight = 2.0 / total_volume  # Small weight for bitters
            else:
                volume_weight = component['ml'] / total_volume

            # Add weighted flavors to cocktail profile
            for flavor, strength in ingredients[ingredient_name].items():
                idx = flavor_to_idx[flavor]
                cocktail_flavors[idx] += strength * volume_weight

        # Calculate co-occurrence for this cocktail
        # Using minimum of two flavors as co-occurrence measure
        for i in range(n_flavors):
            for j in range(i, n_flavors):  # Include diagonal for self-co-occurrence
                co_score = min(cocktail_flavors[i], cocktail_flavors[j])
                cooccurrence[i, j] += co_score
                if i != j:
                    cooccurrence[j, i] += co_score  # Symmetric matrix

        total_cocktails += 1

    # Normalize by number of cocktails
    if total_cocktails > 0:
        cooccurrence = cooccurrence / total_cocktails

    return cooccurrence, flavor_dimensions

def visualize_cooccurrence(cooccurrence_matrix, flavor_dimensions, output_path):
    """Create a heatmap visualization of the co-occurrence matrix."""
    # Create figure with larger size for better readability
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(20, 8))

    # Full co-occurrence matrix
    sns.heatmap(cooccurrence_matrix,
                xticklabels=flavor_dimensions,
                yticklabels=flavor_dimensions,
                annot=True,
                fmt='.3f',
                cmap='YlOrRd',
                cbar_kws={'label': 'Co-occurrence Score'},
                ax=ax1)
    ax1.set_title('Flavor Co-occurrence Matrix (Full)', fontsize=14, fontweight='bold')
    ax1.set_xlabel('Flavor', fontsize=12)
    ax1.set_ylabel('Flavor', fontsize=12)

    # Normalize for correlation-style view (symmetric normalization)
    # Normalize each element [i,j] by sqrt(diagonal[i] * diagonal[j])
    # This preserves symmetry and gives a correlation-like measure
    normalized_matrix = cooccurrence_matrix.copy()
    for i in range(len(flavor_dimensions)):
        for j in range(len(flavor_dimensions)):
            diag_i = cooccurrence_matrix[i, i]
            diag_j = cooccurrence_matrix[j, j]
            if diag_i > 0 and diag_j > 0:
                normalized_matrix[i, j] = cooccurrence_matrix[i, j] / np.sqrt(diag_i * diag_j)
            else:
                normalized_matrix[i, j] = 0

    sns.heatmap(normalized_matrix,
                xticklabels=flavor_dimensions,
                yticklabels=flavor_dimensions,
                annot=True,
                fmt='.2f',
                cmap='coolwarm',
                center=0.5,
                vmin=0,
                vmax=1,
                cbar_kws={'label': 'Normalized Co-occurrence (Correlation-like)'},
                ax=ax2)
    ax2.set_title('Flavor Co-occurrence Matrix (Normalized - Symmetric)', fontsize=14, fontweight='bold')
    ax2.set_xlabel('Flavor', fontsize=12)
    ax2.set_ylabel('Flavor', fontsize=12)

    plt.tight_layout()
    plt.savefig(output_path, dpi=150, bbox_inches='tight')
    print(f"Saved visualization to {output_path}")

    return fig

def print_top_cooccurrences(cooccurrence_matrix, flavor_dimensions, top_n=20):
    """Print the top co-occurring flavor pairs."""
    n_flavors = len(flavor_dimensions)
    pairs = []

    # Get all unique pairs (excluding diagonal)
    for i in range(n_flavors):
        for j in range(i+1, n_flavors):
            pairs.append((flavor_dimensions[i], flavor_dimensions[j], cooccurrence_matrix[i, j]))

    # Sort by co-occurrence score
    pairs.sort(key=lambda x: x[2], reverse=True)

    print(f"\nTop {top_n} Co-occurring Flavor Pairs:")
    print("-" * 50)
    for i, (flavor1, flavor2, score) in enumerate(pairs[:top_n], 1):
        print(f"{i:2d}. {flavor1:12s} + {flavor2:12s}: {score:.4f}")

def save_matrix_csv(cooccurrence_matrix, flavor_dimensions, output_path):
    """Save the co-occurrence matrix as a CSV file."""
    df = pd.DataFrame(cooccurrence_matrix,
                     index=flavor_dimensions,
                     columns=flavor_dimensions)
    df.to_csv(output_path)
    print(f"Saved co-occurrence matrix to {output_path}")

def main():
    # Define paths
    base_dir = Path(__file__).parent
    ingredients_path = base_dir / "public" / "data" / "ingredients.csv"
    recipes_path = base_dir / "public" / "data" / "recipes.json"
    output_image = base_dir / "flavor_cooccurrence_heatmap.png"
    output_csv = base_dir / "flavor_cooccurrence_matrix.csv"

    # Load data
    print("Loading ingredients...")
    ingredients, flavor_dimensions = load_ingredients(ingredients_path)
    print(f"Loaded {len(ingredients)} ingredients with {len(flavor_dimensions)} flavor dimensions")

    print("\nLoading recipes...")
    recipes = load_recipes(recipes_path)
    print(f"Loaded {len(recipes)} recipes")

    # Calculate co-occurrence matrix
    print("\nCalculating co-occurrence matrix...")
    cooccurrence_matrix, flavors = calculate_cooccurrence_matrix(
        recipes, ingredients, flavor_dimensions
    )

    # Save results
    save_matrix_csv(cooccurrence_matrix, flavor_dimensions, output_csv)

    # Print analysis
    print("\nFlavor dimensions:", flavor_dimensions)
    print(f"\nCo-occurrence matrix shape: {cooccurrence_matrix.shape}")

    # Verify symmetry
    is_symmetric = np.allclose(cooccurrence_matrix, cooccurrence_matrix.T)
    print(f"Matrix is symmetric: {is_symmetric}")

    # Print some statistics
    print_top_cooccurrences(cooccurrence_matrix, flavor_dimensions)

    # Visualize
    print("\nCreating visualization...")
    visualize_cooccurrence(cooccurrence_matrix, flavor_dimensions, output_image)

    # Don't show interactively, just save the files
    print(f"\nAnalysis complete! Check the following files:")
    print(f"  - Heatmap: {output_image}")
    print(f"  - CSV Matrix: {output_csv}")

if __name__ == "__main__":
    main()