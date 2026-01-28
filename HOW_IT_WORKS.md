# 🧠 How It Works: The Science of Orbital Insight

Orbital Insight uses a deterministic computer vision pipeline to analyze satellite imagery. Unlike "black box" deep learning models, our approach uses explicit spectral and geometric rules, making the results interpretable and scientifically valid for optical imagery (Sentinel-2, Landsat, or standard drone/aerial photos).

## 1. The Pipeline Architecture

The analysis follows a 4-stage process:

1.  **Pre-processing**: Noise reduction and alignment.
2.  **Segmentation**: Classifying pixels into land cover types.
3.  **Change Logic**: Boolean operations to identify state transitions.
4.  **Analysis**: Metric calculation and visual annotation.

## 2. Image Segmentation (HSV Space)

We convert images from RGB to **HSV (Hue, Saturation, Value)** color space. This separates "Color" (Hue) from "Lightness" (Value), allowing us to handle shadows and different lighting conditions better than RGB.

### Land Cover Classes
We define the following spectral masks:
-   **Water**: High Saturation, Blue Hue range `[90-140]`.
-   **Vegetation**: Moderate Saturation, Green Hue range `[35-85]`.
-   **Urban/Built-up**: Low Saturation (Gray), High Value (Bright) or Low Value (Asphalt).
-   **Barren Land**: The remaining pixels that are neither water, veg, nor built-up.

## 3. Change Detection Logic

We compare the Time T1 (Before) and Time T2 (After) masks using bitwise boolean logic:

| Phenomenon | Logic Formula | Explanation |
| :--- | :--- | :--- |
| **Deforestation** | `Veg(T1) AND NOT Veg(T2)` | Vegetation existed before but is gone now. |
| **Afforestation** | `NOT Veg(T1) AND Veg(T2)` | Vegetation did not exist before but does now. |
| **Urbanization** | `NOT Urban(T1) AND Urban(T2)` | New concrete/asphalt structures appeared. |
| **Flood** | `NOT Water(T1) AND Water(T2)` | Dry land is now submerged. |
| **Drought** | `Water(T1) AND NOT Water(T2)` | Water body has receded. |
| **Desertification** | `Deforestation AND Barren(T2)` | Vegetation lost and replaced by barren soil (not buildings). |

## 4. Advanced Feature Detection

### 🔥 Fire / Burn Scars
Burned land has a distinct spectral signature: **Very Low Value (Dark)** and **Very Low Saturation (Ashy)**.
-   **Rule**: `Dark(T2) AND Land(T2) AND NOT Dark(T1)`

### 🛣️ Road Detection (Geometric Analysis)
Urban pixels are analyzed using **Contour Approximation**.
-   **Solidity/Aspect Ratio**: Buildings are usually "blocky" (Aspect Ratio ~1:1). Roads are "linear" (Aspect Ratio > 4:1).
-   We filter the `Urbanization` mask: if a new urban shape is long and thin, it is classified as **Road Infrastructure**.

### 🏗️ Active Construction
Construction sites typically involve cleared earth or bright concrete foundations.
-   **Rule**: `HighBrightness(T2) AND Land(T2) AND NOT HighBrightness(T1)`

## 5. The Verdict Engine

The system aggregates all pixel counts to calculate percentages relative to the total land area. A decision tree then generates the natural language verdict:
-   *If `Urban > 5%` and `Roads > 30% of Urban`: "Significant infrastructure development detected."*
-   *If `Desertification > 0.5%`: "Warning: Signs of desertification."*

## Limitations
-   **Shadows**: Deep cloud shadows may be misclassified as water or burn scars.
-   **Resolution**: Very small changes (< 50 pixels) are filtered out as noise.
